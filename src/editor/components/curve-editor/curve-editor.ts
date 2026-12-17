import { ChangeDetectionStrategy, Component, ElementRef, computed, input, output, signal, viewChild } from '@angular/core';

/** A point of the curve: x and y, both 0…1. */
export type CurvePoint = [number, number];

/** Viewbox of the drawing, in its own units. */
const W = 200, H = 64, PAD = 5;

/**
 * Edits a curve over 0…1 (x rising, y 0…1, straight lines between points):
 * drag a point to move it, double-click the line to add one, double-click a
 * point to remove it. The first and last points stay at x = 0 and x = 1.
 */
@Component({
  selector: 'editor-curve-editor',
  templateUrl: './curve-editor.html',
  styleUrl: './curve-editor.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurveEditor {
  readonly points = input.required<CurvePoint[]>();
  /** Shown above the curve. */
  readonly label = input('');
  readonly title = input('');
  /** Not `change`: native change events bubble to a listener of that name. */
  readonly changed = output<CurvePoint[]>();

  protected readonly W = W;
  protected readonly H = H;
  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');
  /** The points while one is dragged (sent on every move). */
  private readonly live = signal<CurvePoint[] | null>(null);
  private dragging = -1;

  protected readonly shown = computed(() => this.live() ?? this.points());
  protected readonly line = computed(() => this.shown().map(([x, y]) => `${this.px(x)},${this.py(y)}`).join(' '));
  protected readonly area = computed(() => `${this.px(0)},${this.py(0)} ${this.line()} ${this.px(1)},${this.py(0)}`);

  protected px(x: number): number {
    return PAD + x * (W - PAD * 2);
  }

  protected py(y: number): number {
    return H - PAD - y * (H - PAD * 2);
  }

  /** A pointer position as curve coordinates. */
  private at(e: PointerEvent | MouseEvent): CurvePoint {
    const box = this.svg().nativeElement.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * W;
    const y = ((e.clientY - box.top) / box.height) * H;
    return [CurveEditor.clamp01((x - PAD) / (W - PAD * 2)), CurveEditor.clamp01((H - PAD - y) / (H - PAD * 2))];
  }

  protected grab(index: number, e: PointerEvent): void {
    e.preventDefault();
    e.stopPropagation();
    this.dragging = index;
    this.live.set(this.points().map((p) => [...p] as CurvePoint));
    (e.target as Element).setPointerCapture(e.pointerId);
  }

  protected move(e: PointerEvent): void {
    const pts = this.live();
    if (this.dragging < 0 || !pts) return;
    const i = this.dragging;
    let [x, y] = this.at(e);
    // The ends stay at the ends; the others between their neighbours.
    if (i === 0) x = 0;
    else if (i === pts.length - 1) x = 1;
    else x = Math.min(Math.max(x, pts[i - 1][0] + 0.01), pts[i + 1][0] - 0.01);
    const next = pts.map((p, k) => (k === i ? [CurveEditor.round(x), CurveEditor.round(y)] : p) as CurvePoint);
    this.live.set(next);
    this.changed.emit(next);
  }

  protected release(): void {
    this.dragging = -1;
    this.live.set(null);
  }

  protected addAt(e: MouseEvent): void {
    const [x, y] = this.at(e);
    const pts = this.points();
    if (x <= 0 || x >= 1) return;
    const next = [...pts, [CurveEditor.round(x), CurveEditor.round(y)] as CurvePoint].sort((a, b) => a[0] - b[0]);
    this.changed.emit(next);
  }

  protected remove(index: number, e: MouseEvent): void {
    e.stopPropagation();
    const pts = this.points();
    if (index === 0 || index === pts.length - 1 || pts.length <= 2) return;
    this.changed.emit(pts.filter((_, k) => k !== index));
  }

  private static clamp01(v: number): number {
    return Math.min(Math.max(v, 0), 1);
  }

  private static round(v: number): number {
    return Math.round(v * 1000) / 1000;
  }
}

