import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, effect, input, signal, viewChild } from '@angular/core';
import { BakedMesh } from '@editor/props/format/prop-vertices';
import { OrbitView, PropPreviewRenderer } from './prop-preview-renderer';
import { tr } from '../prop-creator.utils';

/**
 * The Prop Creator's preview: the baked mesh on its own canvas, turned by
 * dragging with any button and zoomed with the wheel. Draws only when something changed.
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
  /** The textures repeat past their top and bottom. */
  readonly repeatsUp = input(false);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  protected readonly failed = signal(false);
  private renderer: PropPreviewRenderer | null = null;
  private view: OrbitView = { yaw: 0.6, pitch: 0.35, distance: 2.6 };
  private drag: { id: number; x: number; y: number } | null = null;
  private frame = 0;
  private resize?: ResizeObserver;

  constructor() {
    effect(() => {
      const mesh = this.mesh();
      const doubleSided = this.doubleSided();
      if (this.renderer && mesh) this.renderer.setMesh(mesh, doubleSided);
      this.redraw();
    });
    effect(() => {
      const texture = this.texture(), repeatsUp = this.repeatsUp();
      if (this.renderer && texture) this.renderer.setTexture(texture, repeatsUp);
      this.redraw();
    });
    effect(() => {
      const normal = this.normal(), repeatsUp = this.repeatsUp();
      this.renderer?.setNormal(normal, repeatsUp);
      this.redraw();
    });
    effect(() => {
      const ao = this.aoOnly();
      if (this.renderer) this.renderer.aoOnly = ao;
      this.redraw();
    });
    effect(() => {
      const cutoff = this.alphaCutoff();
      if (this.renderer) this.renderer.alphaCutoff = cutoff;
      this.redraw();
    });
  }

  ngAfterViewInit(): void {
    const canvas = this.canvas().nativeElement;
    try {
      this.renderer = new PropPreviewRenderer(canvas);
    } catch {
      this.failed.set(true);
      return;
    }
    const mesh = this.mesh();
    if (mesh) this.renderer.setMesh(mesh, this.doubleSided());
    const texture = this.texture();
    if (texture) this.renderer.setTexture(texture, this.repeatsUp());
    this.renderer.setNormal(this.normal(), this.repeatsUp());
    this.renderer.aoOnly = this.aoOnly();
    this.renderer.alphaCutoff = this.alphaCutoff();
    this.resize = new ResizeObserver(() => this.redraw());
    this.resize.observe(canvas);
    this.redraw();
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    this.resize?.disconnect();
    this.renderer?.destroy();
    this.renderer = null;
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

  private redraw(): void {
    if (!this.renderer || this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.renderer?.draw(this.view);
    });
  }
}
