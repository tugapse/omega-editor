import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, signal } from '@angular/core';
import { SceneEntity, UiNode, UiPoint, UiRect } from 'omega-game-engine';
import { SceneTreeService } from '@editor/scene/tree/scene-tree.service';
import { scoped } from '../../../i18n/i18n';
import { UiEntitiesService } from '../entities/ui-entities.service';
import { RectHistoryService, RectState } from '../rect-history.service';
import { StageDrag, StageHandle } from './stage-drag';
import { StageMarksBuilder } from './stage-marks';
import { StagePicking } from './stage-picking';
import { SnapLines, StageSnap } from './stage-snap';
import { UiStageService } from './ui-stage.service';

const tr = scoped('editor.ui_stage');

/** A press that moves less than this is a click (px). */
const CLICK = 3;
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

interface Session {
  start: UiPoint;
  last: UiPoint;
  moved: boolean;
  /** Null: the view itself is dragged. */
  drag: StageDrag | null;
  entity: SceneEntity | null;
  before: RectState | null;
  /** What a click without moving selects. */
  click: SceneEntity | null | undefined;
}

/** Lies over the UI view: selects, moves and resizes the elements, and moves the view. */
@Component({
  selector: 'editor-ui-stage',
  templateUrl: './ui-stage.html',
  styleUrl: './ui-stage.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    tabindex: '0', '[attr.aria-label]': "tr('label.stage')",
    '(pointerdown)': 'down($event)', '(pointermove)': 'move($event)', '(pointerup)': 'up($event)', '(pointercancel)': 'up($event)',
    '(pointerleave)': 'hovered.set(null)', '(wheel)': 'wheel($event)', '(dblclick)': 'deep($event)', '(contextmenu)': '$event.preventDefault()',
    '(keydown)': 'key($event)', '(keyup)': 'keyUp($event)',
  },
})
export class UiStage {
  protected readonly tr = tr;
  protected readonly stage = inject(UiStageService);
  private readonly tree = inject(SceneTreeService);
  private readonly rects = inject(RectHistoryService);
  private readonly entities = inject(UiEntitiesService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly hovered = signal<UiNode | null>(null);
  private readonly guides = signal<SnapLines | null>(null);
  private session: Session | null = null;
  private nudging: { entity: SceneEntity; before: RectState } | null = null;

  protected readonly marks = computed(
    () => {
      this.stage.frame();
      return StageMarksBuilder.build(this.stage.viewport, this.stage.canvases, this.stage.selected(), this.hovered(), this.guides());
    },
    // The same picture every frame changes nothing here.
    { equal: (a, b) => JSON.stringify(a) === JSON.stringify(b) },
  );
  protected readonly empty = computed(() => this.stage.frame() > 0 && !this.stage.canvases.length);
  /** Why dragging the selected element does nothing. */
  protected readonly inLayout = computed(() => {
    this.stage.frame();
    return !!this.selectedNode()?.inLayout;
  });

  protected addCanvas(): void {
    void this.entities.addCanvas('screen');
  }

  protected down(event: PointerEvent): void {
    if ((event.target as Element).closest('button')) return;
    this.host.focus({ preventScroll: true });
    this.host.setPointerCapture(event.pointerId);
    const at = this.point(event), session: Session = { start: at, last: at, moved: false, drag: null, entity: null, before: null, click: undefined };
    this.session = session;
    if (event.button !== 0) {
      event.preventDefault();
      return;
    }
    const handle = (event.target as Element).getAttribute('data-handle') as StageHandle | null;
    const selected = this.selectedNode();
    if (handle && selected) return this.hold(session, selected, handle);

    const hits = StagePicking.at(this.stage.canvases, at.x, at.y), node = StagePicking.choose(hits, this.stage.selected());
    const keeps = selected && hits.some((h) => StagePicking.isIn(h.node.entity, selected.entity));
    // Pressing on the selected element drags it, whatever is over it; a click may still go to that.
    if (keeps) session.click = node?.entity ?? null;
    else this.select(node?.entity ?? null);
    const dragged = keeps ? selected : node;
    if (dragged) this.hold(session, dragged, 'move');
  }

  protected move(event: PointerEvent): void {
    const at = this.point(event), s = this.session;
    if (!s) {
      this.hovered.set(StagePicking.choose(StagePicking.at(this.stage.canvases, at.x, at.y), this.stage.selected()));
      return;
    }
    if (!s.moved && Math.hypot(at.x - s.start.x, at.y - s.start.y) < CLICK) return;
    s.moved = true;
    if (s.drag && s.entity) {
      const rect = s.entity.getBehaviour(UiRect), { box, guides } = s.drag.to(at.x, at.y, { keepRatio: event.shiftKey, free: event.ctrlKey || event.metaKey });
      rect?.setBox(box, s.drag.parent);
      this.guides.set(guides);
    } else if (event.buttons & 6) {
      this.stage.view.pan(at.x - s.last.x, at.y - s.last.y, this.stage.viewport);
    }
    s.last = at;
  }

  protected up(event: PointerEvent): void {
    const s = this.session;
    this.session = null;
    this.guides.set(null);
    if (!s) return;
    if (this.host.hasPointerCapture(event.pointerId)) this.host.releasePointerCapture(event.pointerId);
    if (s.moved && s.entity && s.before) this.rects.moved(s.entity, s.before);
    else if (!s.moved && s.click !== undefined) this.select(s.click);
  }

  /** A double click goes into what is under it. */
  protected deep(event: MouseEvent): void {
    event.stopPropagation();
    const at = this.point(event), node = StagePicking.choose(StagePicking.at(this.stage.canvases, at.x, at.y), null, true);
    if (node) this.select(node.entity);
  }

  protected wheel(event: WheelEvent): void {
    event.preventDefault();
    const at = this.point(event);
    this.stage.view.zoomAt(Math.exp(-event.deltaY * 0.0015), at.x, at.y, this.stage.viewport);
  }

  protected key(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key.toLowerCase() === 'f') this.stage.view.fit();
    const arrow = ARROWS[event.key], node = this.selectedNode();
    if (!arrow || !node || node.inLayout) return;
    event.preventDefault();
    this.nudging ??= { entity: node.entity, before: RectHistoryService.stateOf(node.rect) };
    const step = event.shiftKey ? 10 : 1;
    node.rect.position.x += arrow[0] * step;
    node.rect.position.y += arrow[1] * step;
  }

  /** Holding an arrow is one step of the history. */
  protected keyUp(event: KeyboardEvent): void {
    if (!ARROWS[event.key] || !this.nudging) return;
    this.rects.moved(this.nudging.entity, this.nudging.before);
    this.nudging = null;
  }

  private hold(session: Session, node: UiNode, handle: StageHandle): void {
    const canvas = this.stage.canvases.find((c) => c.nodeOf(node.entity));
    if (!canvas || (handle === 'move' && node.inLayout)) return;
    const neighbours = canvas.nodes.filter((n) => n !== node && n.parent === node.parent);
    session.drag = new StageDrag(node, canvas.onScreen, handle, session.start, StageSnap.lines(node.room, neighbours));
    session.entity = node.entity;
    session.before = RectHistoryService.stateOf(node.rect);
  }

  private selectedNode(): UiNode | null {
    const entity = this.stage.selected();
    for (const canvas of this.stage.canvases) {
      const node = canvas.nodeOf(entity);
      if (node) return node;
    }
    return null;
  }

  private select(entity: SceneEntity | null): void {
    // Beside the elements: the canvas they are on.
    const next = entity ?? this.stage.canvas?.parent ?? null;
    if (next && next !== this.stage.selected()) this.tree.onEntitySelected.emit(next);
  }

  private point(event: MouseEvent): UiPoint {
    const rect = this.host.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
}
