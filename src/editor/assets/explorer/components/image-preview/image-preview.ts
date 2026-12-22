import { ChangeDetectionStrategy, Component, computed, ElementRef, HostListener, input, output, signal, viewChild } from '@angular/core';
import { scoped } from '../../../../../i18n/i18n';
import { ImageView, ImageViews, Size } from './image-view';

const tr = scoped('editor.asset_explorer.image_preview.image_preview');

/**
 * An image file at any zoom: it opens as large as fits (small pixel art grows,
 * by whole sizes, and stays sharp). The wheel zooms around the pointer, dragging
 * moves it, double-click switches between fitted and actual size; + − 0 and 1 too.
 */
@Component({
  selector: 'app-image-preview',
  templateUrl: './image-preview.html',
  styleUrl: './image-preview.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImagePreview {
  protected readonly tr = tr;

  readonly name = input.required<string>();
  readonly url = input.required<string>();
  readonly closed = output<void>();

  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');

  /** The image's own size, once it has loaded. */
  protected readonly size = signal<Size | null>(null);
  protected readonly view = signal<ImageView | null>(null);
  private drag: { id: number; x: number; y: number } | null = null;
  protected readonly dragging = signal(false);

  protected readonly zoom = computed(() => ImageViews.percent(this.view()?.scale ?? 1));
  /** Pixels stay square from twice the size up (at smaller zooms smoothing reads better). */
  protected readonly pixelated = computed(() => (this.view()?.scale ?? 1) >= 2);
  protected readonly transform = computed(() => {
    const v = this.view();
    return v ? `translate(${v.x}px, ${v.y}px) scale(${v.scale})` : 'none';
  });

  protected onLoad(event: Event): void {
    const img = event.target as HTMLImageElement;
    this.size.set({ width: img.naturalWidth, height: img.naturalHeight });
    this.fit();
  }

  protected fit(): void {
    const size = this.size();
    if (size) this.view.set(ImageViews.fit(size, this.boxSize()));
  }

  protected actualSize(): void {
    const size = this.size();
    if (size) this.view.set(ImageViews.centred(size, this.boxSize(), 1));
  }

  /** One zoom step in or out, around the middle of the box. */
  protected stepZoom(direction: 1 | -1): void {
    const view = this.view();
    if (!view) return;
    const { width, height } = this.boxSize();
    this.view.set(ImageViews.zoomAt(view, ImageViews.step(view.scale, direction), width / 2, height / 2));
  }

  protected onWheel(event: WheelEvent): void {
    const view = this.view();
    if (!view) return;
    event.preventDefault();
    const [px, py] = this.pointIn(event);
    this.view.set(ImageViews.zoomAt(view, ImageViews.wheel(view.scale, event.deltaY), px, py));
  }

  protected onPointerDown(event: PointerEvent): void {
    if (event.button !== 0 || !this.view()) return;
    this.drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.dragging.set(true);
  }

  protected onPointerMove(event: PointerEvent): void {
    const view = this.view();
    if (!this.drag || event.pointerId !== this.drag.id || !view) return;
    this.view.set(ImageViews.pan(view, event.clientX - this.drag.x, event.clientY - this.drag.y));
    this.drag = { ...this.drag, x: event.clientX, y: event.clientY };
  }

  protected onPointerUp(event: PointerEvent): void {
    if (this.drag?.id !== event.pointerId) return;
    this.drag = null;
    this.dragging.set(false);
  }

  /** Fitted ⇄ actual size. */
  protected onDoubleClick(): void {
    const size = this.size();
    if (!size) return;
    const fitted = ImageViews.fit(size, this.boxSize());
    if (Math.abs((this.view()?.scale ?? 0) - fitted.scale) < 1e-6) this.actualSize();
    else this.view.set(fitted);
  }

  @HostListener('document:keydown', ['$event'])
  protected onKey(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest?.('input, textarea, [contenteditable]')) return;
    const act: Record<string, () => void> = {
      Escape: () => this.closed.emit(),
      '+': () => this.stepZoom(1),
      '=': () => this.stepZoom(1),
      '-': () => this.stepZoom(-1),
      '0': () => this.fit(),
      '1': () => this.actualSize(),
    };
    const run = act[event.key];
    if (!run) return;
    event.preventDefault();
    event.stopPropagation();
    run();
  }

  @HostListener('window:resize')
  protected onResize(): void {
    this.fit();
  }

  private boxSize(): Size {
    const rect = this.box().nativeElement.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  }

  private pointIn(event: MouseEvent): [number, number] {
    const rect = this.box().nativeElement.getBoundingClientRect();
    return [event.clientX - rect.left, event.clientY - rect.top];
  }
}
