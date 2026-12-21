import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, computed, inject, input, viewChild } from '@angular/core';
import { NodePreviews } from '../preview/node-previews';
import { tr } from '../shader-graph.i18n';
import { PREVIEW_SIZE } from './node-layout';

/** The picture under a Preview node's ports, drawn by the window's NodePreviews. */
@Component({
  selector: 'editor-node-preview-view',
  template: `
    <canvas #canvas [width]="pixels" [height]="pixels" [style.width.px]="size" [style.height.px]="size"></canvas>
    @if (state() === 'empty') {
      <p class="message">{{ tr('status.preview_node_empty') }}</p>
    } @else if (state() === 'error') {
      <p class="message error">{{ tr('error.preview_compile') }}</p>
    }
  `,
  styles: `
    :host { position: relative; display: flex; justify-content: center; padding-bottom: 8px; }
    canvas { border-radius: 4px; background: rgba(0, 0, 0, 0.25); }
    .message { position: absolute; inset: 0 0 8px; margin: 0; display: flex; align-items: center; justify-content: center; text-align: center; padding: 0 16px; opacity: 0.6; }
    .error { color: #e58a80; opacity: 1; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NodePreviewView implements AfterViewInit, OnDestroy {
  protected readonly tr = tr;
  readonly nodeId = input.required<string>();
  private readonly previews = inject(NodePreviews);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  protected readonly size = PREVIEW_SIZE;
  protected readonly pixels = Math.round(PREVIEW_SIZE * Math.min(window.devicePixelRatio || 1, 2));
  protected readonly state = computed(() => this.previews.states().get(this.nodeId()) ?? 'empty');

  ngAfterViewInit(): void {
    this.previews.attach(this.nodeId(), this.canvas().nativeElement);
  }

  ngOnDestroy(): void {
    this.previews.detach(this.nodeId());
  }
}
