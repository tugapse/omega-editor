import { ChangeDetectionStrategy, Component, computed, ElementRef, HostListener, inject, signal, ViewChild } from '@angular/core';
import { ANY_STATE } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { ControllerEdits } from '../controller-edits';
import { ControllerSession } from '../controller-session';
import { GraphBox, GraphGeometry } from '../graph-geometry';

const tr = scoped('editor.animator_controller.controller_graph');

/** What a pointer drag is doing. */
type Drag =
  | { kind: 'pan'; startX: number; startY: number; panX: number; panY: number }
  | { kind: 'move'; name: string; dx: number; dy: number; moved: boolean }
  | { kind: 'link'; from: string; x: number; y: number };

/**
 * A controller's states as boxes and its transitions as arrows. Drag a box to move it, its
 * handle onto another box to add a transition, the background to look around; Delete removes
 * what is selected.
 */
@Component({
  selector: 'editor-controller-graph',
  templateUrl: './controller-graph.html',
  styleUrl: './controller-graph.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ControllerGraph {
  protected readonly tr = tr;
  protected readonly session = inject(ControllerSession);
  protected readonly W = GraphGeometry.width;
  protected readonly H = GraphGeometry.height;
  protected readonly ANY = ANY_STATE;

  @ViewChild('svg', { static: true }) private svg!: ElementRef<SVGSVGElement>;

  protected pan = signal({ x: 0, y: 0 });
  /** Where a state being moved is drawn, before the move is applied. */
  protected moving = signal<{ name: string; x: number; y: number } | null>(null);
  /** A transition being drawn: from a box to the pointer. */
  protected linking = signal<{ from: string; x: number; y: number } | null>(null);
  private drag: Drag | null = null;

  protected boxes = computed(() => {
    const m = this.moving();
    return GraphGeometry.boxes(this.session.controller()).map((b) => (m && b.name === m.name ? { ...b, x: m.x, y: m.y } : b));
  });
  protected arrows = computed(() => {
    const m = this.moving();
    const c = this.session.controller();
    if (!m) return GraphGeometry.arrows(c);
    return GraphGeometry.arrows({ ...c, states: c.states.map((s) => (s.name === m.name ? { ...s, position: { x: m.x, y: m.y } } : s)) });
  });
  protected linkLine = computed(() => {
    const l = this.linking();
    const from = l && this.boxes().find((b) => b.name === l.from);
    return l && from ? { x1: from.x + this.W / 2, y1: from.y + this.H / 2, x2: l.x, y2: l.y } : null;
  });

  protected isSelectedState(name: string): boolean {
    const s = this.session.selection();
    return s?.kind === 'state' && s.name === name;
  }

  protected isSelectedArrow(index: number): boolean {
    const s = this.session.selection();
    const t = s?.kind === 'transition' ? this.session.controller().transitions[s.index] : null;
    const mine = this.session.controller().transitions[index];
    return !!t && !!mine && t.from === mine.from && t.to === mine.to;
  }

  protected label(box: GraphBox): string {
    return box.name === ANY_STATE ? tr('label.any_state') : box.name;
  }

  /** The point in graph space under a pointer event. */
  private point(event: PointerEvent): { x: number; y: number } {
    const r = this.svg.nativeElement.getBoundingClientRect();
    return { x: event.clientX - r.left - this.pan().x, y: event.clientY - r.top - this.pan().y };
  }

  protected onBackgroundDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    this.session.selection.set(null);
    this.drag = { kind: 'pan', startX: event.clientX, startY: event.clientY, panX: this.pan().x, panY: this.pan().y };
    this.capture(event);
  }

  protected onBoxDown(event: PointerEvent, box: GraphBox): void {
    if (event.button !== 0) return;
    event.stopPropagation();
    if (box.name === ANY_STATE) {
      this.session.selection.set(null);
      return;
    }
    this.session.selection.set({ kind: 'state', name: box.name });
    const p = this.point(event);
    this.drag = { kind: 'move', name: box.name, dx: p.x - box.x, dy: p.y - box.y, moved: false };
    this.capture(event);
  }

  protected onHandleDown(event: PointerEvent, box: GraphBox): void {
    if (event.button !== 0) return;
    event.stopPropagation();
    const p = this.point(event);
    this.drag = { kind: 'link', from: box.name, x: p.x, y: p.y };
    this.linking.set({ from: box.name, x: p.x, y: p.y });
    this.capture(event);
  }

  protected onArrowDown(event: PointerEvent, index: number): void {
    if (event.button !== 0) return;
    event.stopPropagation();
    this.session.selection.set({ kind: 'transition', index });
  }

  protected onMove(event: PointerEvent): void {
    const d = this.drag;
    if (!d) return;
    if (d.kind === 'pan') {
      this.pan.set({ x: d.panX + event.clientX - d.startX, y: d.panY + event.clientY - d.startY });
    } else if (d.kind === 'move') {
      const p = this.point(event);
      d.moved = true;
      this.moving.set({ name: d.name, x: Math.round((p.x - d.dx) / 10) * 10, y: Math.round((p.y - d.dy) / 10) * 10 });
    } else {
      const p = this.point(event);
      this.linking.set({ from: d.from, x: p.x, y: p.y });
    }
  }

  protected onUp(event: PointerEvent): void {
    const d = this.drag;
    this.drag = null;
    if (d?.kind === 'move') {
      const m = this.moving();
      this.moving.set(null);
      if (d.moved && m) this.session.apply(ControllerEdits.updateState(this.session.controller(), m.name, { position: { x: m.x, y: m.y } }));
    } else if (d?.kind === 'link') {
      this.linking.set(null);
      const p = this.point(event);
      const target = GraphGeometry.boxAt(this.boxes(), p.x, p.y);
      if (target && target.name !== ANY_STATE && target.name !== d.from) {
        const next = ControllerEdits.addTransition(this.session.controller(), d.from, target.name);
        this.session.apply(next);
        if (next.transitions.length) this.session.selection.set({ kind: 'transition', index: next.transitions.length - 1 });
      }
    }
  }

  /** Puts the states back in view. */
  center(): void {
    const boxes = this.boxes();
    const r = this.svg.nativeElement.getBoundingClientRect();
    const minX = Math.min(...boxes.map((b) => b.x));
    const minY = Math.min(...boxes.map((b) => b.y));
    const maxX = Math.max(...boxes.map((b) => b.x + this.W));
    const maxY = Math.max(...boxes.map((b) => b.y + this.H));
    this.pan.set({ x: Math.round(r.width / 2 - (minX + maxX) / 2), y: Math.round(r.height / 2 - (minY + maxY) / 2) });
  }

  /** The middle of the view, in graph space: where a new state goes. */
  viewCenter(): { x: number; y: number } {
    const r = this.svg.nativeElement.getBoundingClientRect();
    return { x: Math.round((r.width / 2 - this.pan().x - this.W / 2) / 10) * 10, y: Math.round((r.height / 2 - this.pan().y - this.H / 2) / 10) * 10 };
  }

  @HostListener('keydown', ['$event'])
  protected onKey(event: KeyboardEvent): void {
    if (event.key !== 'Delete' && event.key !== 'Backspace') return;
    if ((event.target as HTMLElement).closest('input, select, textarea')) return;
    const s = this.session.selection();
    const c = this.session.controller();
    if (s?.kind === 'state') this.session.apply(ControllerEdits.removeState(c, s.name));
    else if (s?.kind === 'transition') this.session.apply(ControllerEdits.removeTransition(c, s.index));
    else return;
    event.preventDefault();
    this.session.selection.set(null);
  }

  private capture(event: PointerEvent): void {
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    this.svg.nativeElement.focus();
  }
}
