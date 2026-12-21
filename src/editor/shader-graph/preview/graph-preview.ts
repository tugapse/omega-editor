import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, effect, input, signal, viewChild } from '@angular/core';
import { CompiledShaderGraph } from 'omega-game-engine';
import { tr } from '../shader-graph.i18n';
import { GraphPreviewRenderer, PreviewImageLoader, PreviewView } from './graph-preview-renderer';
import { PreviewShape } from './preview-meshes';

/** How long a graph must stay the same before the preview compiles it. */
const REBUILD_MS = 300;

/**
 * The graph on a ball, a cube or a plane: drag to turn it, wheel to zoom.
 * It compiles the graph a moment after it stops changing, and keeps drawing
 * only while the graph moves with time.
 */
@Component({
  selector: 'editor-graph-preview',
  templateUrl: './graph-preview.html',
  styleUrl: './graph-preview.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GraphPreview implements AfterViewInit, OnDestroy {
  protected readonly tr = tr;
  readonly compiled = input<CompiledShaderGraph | null>(null);
  readonly loadImage = input.required<PreviewImageLoader>();

  protected readonly shapes: PreviewShape[] = ['sphere', 'cube', 'plane'];
  protected readonly shape = signal<PreviewShape>('sphere');
  protected readonly failed = signal(false);
  protected readonly glError = signal<string | null>(null);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private renderer: GraphPreviewRenderer | null = null;
  private view: PreviewView = { yaw: 0.5, pitch: 0.3, distance: 4.2 };
  private drag: { id: number; x: number; y: number } | null = null;
  private frame = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private resize?: ResizeObserver;

  constructor() {
    effect(() => {
      const compiled = this.compiled();
      clearTimeout(this.timer);
      if (!compiled) return;
      this.timer = setTimeout(() => this.rebuild(compiled), REBUILD_MS);
    });
  }

  ngAfterViewInit(): void {
    const canvas = this.canvas().nativeElement;
    try {
      this.renderer = new GraphPreviewRenderer(canvas, (uri) => this.loadImage()(uri), () => this.redraw());
    } catch {
      this.failed.set(true);
      return;
    }
    const compiled = this.compiled();
    if (compiled) this.rebuild(compiled);
    this.resize = new ResizeObserver(() => this.redraw());
    this.resize.observe(canvas);
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.resize?.disconnect();
    this.renderer?.destroy();
    this.renderer = null;
  }

  protected setShape(shape: PreviewShape): void {
    this.shape.set(shape);
    this.renderer?.setShape(shape);
    this.redraw();
  }

  private rebuild(compiled: CompiledShaderGraph): void {
    if (!this.renderer) return;
    this.glError.set(this.renderer.setGraph(compiled));
    this.redraw();
  }

  protected onDown(e: PointerEvent): void {
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }

  protected onMove(e: PointerEvent): void {
    if (!this.drag || this.drag.id !== e.pointerId) return;
    this.view.yaw -= (e.clientX - this.drag.x) * 0.01;
    this.view.pitch = Math.min(Math.max(this.view.pitch + (e.clientY - this.drag.y) * 0.01, -1.4), 1.4);
    this.drag.x = e.clientX;
    this.drag.y = e.clientY;
    this.redraw();
  }

  protected onUp(e: PointerEvent): void {
    if (this.drag?.id === e.pointerId) this.drag = null;
  }

  protected onWheel(e: WheelEvent): void {
    e.preventDefault();
    e.stopPropagation();
    this.view.distance = Math.min(Math.max(this.view.distance * Math.exp(e.deltaY * 0.001), 2), 10);
    this.redraw();
  }

  private redraw(): void {
    if (!this.renderer || this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      if (!this.renderer) return;
      this.renderer.draw(this.view);
      if (this.renderer.animated && this.canvas().nativeElement.isConnected) this.redraw();
    });
  }
}
