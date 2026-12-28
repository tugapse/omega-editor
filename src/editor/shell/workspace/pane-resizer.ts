import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, output } from '@angular/core';
import { DEFAULT_SIZES, PaneId, TALL_PANES, WorkspaceLayoutService } from '../docking/workspace-layout.service';

/** The bar beside a pane that sizes it, and remembers the size. A double click puts back the first size. */
@Component({
  selector: 'editor-pane-resizer',
  template: '',
  styles: `
    :host {
      flex: none;
      z-index: 10;
      width: 4px;
      cursor: ew-resize;
      touch-action: none;
      background-color: var(--editor-panel-background-10);
      transition: background-color 0.2s ease;
    }
    :host(.horizontal) {
      width: auto;
      height: 4px;
      cursor: ns-resize;
    }
    :host(:hover),
    :host(:active) {
      background-color: var(--editor-panel-H-color);
    }
  `,
  host: {
    role: 'separator',
    '[class.horizontal]': 'horizontal()',
    '[attr.aria-orientation]': "horizontal() ? 'horizontal' : 'vertical'",
    '(pointerdown)': 'start($event)',
    '(pointermove)': 'move($event)',
    '(lostpointercapture)': 'end()',
    '(dblclick)': 'reset()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaneResizer {
  readonly pane = input.required<PaneId>();
  /** The pane comes after the bar: it grows as the bar goes back. */
  readonly after = input(false);
  /** Room (px) the pane leaves to the others beside it: it grows no further. */
  readonly keep = input(0);
  /** Whether it is being dragged. */
  readonly resizing = output<boolean>();

  protected readonly horizontal = computed(() => TALL_PANES.has(this.pane()));
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly layout = inject(WorkspaceLayoutService);
  private from: { at: number; size: number } | null = null;

  protected start(event: PointerEvent): void {
    if (event.button !== 0) return;
    event.preventDefault();
    // The bar gets every move until the button is up, over a canvas or an iframe too.
    this.host.setPointerCapture(event.pointerId);
    this.from = { at: this.position(event), size: this.fit(this.layout.sizes()[this.pane()]) };
    this.resizing.emit(true);
  }

  protected move(event: PointerEvent): void {
    if (!this.from) return;
    const moved = this.position(event) - this.from.at;
    this.layout.resize(this.pane(), this.fit(this.from.size + (this.after() ? -moved : moved)));
  }

  protected end(): void {
    if (!this.from) return;
    this.from = null;
    this.layout.save();
    this.resizing.emit(false);
  }

  protected reset(): void {
    this.layout.resize(this.pane(), DEFAULT_SIZES[this.pane()]);
    this.layout.save();
  }

  /** A size, no larger than what is left once the others have their room. */
  private fit(size: number): number {
    const around = this.host.parentElement;
    if (!this.keep() || !around) return size;
    return Math.min(size, (this.horizontal() ? around.clientHeight : around.clientWidth) - this.keep());
  }

  private position(event: PointerEvent): number {
    return this.horizontal() ? event.clientY : event.clientX;
  }
}
