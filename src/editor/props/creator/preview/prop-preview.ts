import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, effect, input, signal, untracked, viewChild } from '@angular/core';
import { BakedMesh } from '@editor/props/format/prop-vertices';
import { OrbitView, PropPreviewRenderer } from './prop-preview-renderer';
import { tr } from '../prop-creator.utils';

/**
 * The Prop Creator's preview: the baked mesh on its own canvas, turned by
 * dragging with any button and zoomed with the wheel. Draws only when something changed, or the wind blows.
 */
@Component({
  selector: 'editor-prop-preview',
  template: `
    <canvas #canvas (pointerdown)="onDown($event)" (pointermove)="onMove($event)" (pointerup)="onUp($event)"
      (pointercancel)="onUp($event)" (wheel)="onWheel($event)" (contextmenu)="$event.preventDefault()"></canvas>
    @if (failed()) {
      <p class="failed">{{ tr('error.no_webgl') }}</p>
    }
  `,
  styleUrl: './prop-preview.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropPreview implements AfterViewInit, OnDestroy {
  protected readonly tr = tr;
  readonly mesh = input<BakedMesh | null>(null);
  readonly texture = input<ImageData | null>(null);
  readonly normal = input<ImageData | null>(null);
  readonly aoOnly = input(false);
  readonly doubleSided = input(false);
  readonly alphaCutoff = input(0);
  /** Metres of one unit of the prop. */
  readonly metres = input(1);
  /** A person stands beside it, for the scale. */
  readonly person = input(false);
  /** It is grass, which has a wind of its own. */
  readonly grass = input(false);
  /** A bit of field of it, on grass. */
  readonly field = input(false);
  /** It has a shadow. */
  readonly shadows = input(true);
  /** The wind blows. */
  readonly wind = input(false);
  /** The textures repeat past their top and bottom. */
  readonly repeatsUp = input(false);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  protected readonly failed = signal(false);
  private readonly renderer = signal<PropPreviewRenderer | null>(null);
  private view: OrbitView = { yaw: 0.6, pitch: 0.12, distance: 2.1 };
  private drag: { id: number; x: number; y: number } | null = null;
  private frame = 0;
  private resize?: ResizeObserver;

  /** When the wind began (ms). */
  private readonly began = performance.now();

  constructor() {
    this.follow((r) => {
      const mesh = this.mesh(), doubleSided = this.doubleSided();
      if (mesh) r.setMesh(mesh, doubleSided);
    });
    this.follow((r) => {
      const texture = this.texture(), repeatsUp = this.repeatsUp(), cutoff = this.alphaCutoff();
      if (texture) r.setTexture(texture, repeatsUp, cutoff);
      r.alphaCutoff = cutoff;
    });
    this.follow((r) => r.setNormal(this.normal(), this.repeatsUp()));
    this.follow((r) => {
      r.aoOnly = this.aoOnly();
      r.metres = this.metres();
      r.person = this.person();
      r.grass = this.grass();
      r.field = this.field();
      r.shadows = this.shadows();
    });
    this.follow(() => this.wind());
  }

  ngAfterViewInit(): void {
    const canvas = this.canvas().nativeElement;
    try {
      this.renderer.set(new PropPreviewRenderer(canvas));
    } catch {
      this.failed.set(true);
      return;
    }
    this.resize = new ResizeObserver(() => this.redraw());
    this.resize.observe(canvas);
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    this.resize?.disconnect();
    this.renderer()?.destroy();
    this.renderer.set(null);
  }

  protected onDown(e: PointerEvent): void {
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }

  protected onMove(e: PointerEvent): void {
    if (!this.drag || this.drag.id !== e.pointerId) return;
    this.view.yaw -= (e.clientX - this.drag.x) * 0.01;
    this.view.pitch = Math.min(Math.max(this.view.pitch + (e.clientY - this.drag.y) * 0.01, -0.2), 1.45);
    this.drag.x = e.clientX;
    this.drag.y = e.clientY;
    this.redraw();
  }

  protected onUp(e: PointerEvent): void {
    if (this.drag?.id === e.pointerId) this.drag = null;
  }

  protected onWheel(e: WheelEvent): void {
    e.preventDefault();
    this.view.distance = Math.min(Math.max(this.view.distance * Math.exp(e.deltaY * 0.001), 0.8), 12);
    this.redraw();
  }

  /** Tells the renderer something now, and again when what it reads changes. */
  private follow(tell: (renderer: PropPreviewRenderer) => void): void {
    effect(() => {
      const renderer = this.renderer();
      if (!renderer) return;
      tell(renderer);
      this.redraw();
    });
  }

  private redraw(): void {
    if (this.frame) return;
    this.frame = requestAnimationFrame((now) => {
      this.frame = 0;
      const renderer = untracked(this.renderer), wind = untracked(this.wind);
      if (!renderer) return;
      renderer.windTime = wind ? (now - this.began) / 1000 : null;
      // Not while its window is hidden.
      if (this.canvas().nativeElement.clientWidth) renderer.draw(this.view);
      if (wind) this.redraw();
    });
  }
}
