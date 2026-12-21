/**
 * The pictures of a graph window's Preview nodes. One WebGL context draws
 * them all (a browser allows only a few), each into its node's own 2D canvas.
 * They compile a moment after the graph stops changing, and keep drawing only
 * while one of them moves with time.
 */
import { Injectable, OnDestroy, effect, inject, signal } from '@angular/core';
import { CompiledShaderGraph } from 'omega-game-engine';
import { compilePreview } from '../compiler/preview-compiler';
import { isPreviewNode, previewCollapsed, previewShape } from '../nodes/preview-node';
import { ShaderGraphState } from '../state/shader-graph.state';
import { GraphPreviewRenderer, PreviewImageLoader, PreviewView } from './graph-preview-renderer';
import { PreviewShape } from './preview-meshes';

/** How long a graph must stay the same before the previews compile it. */
const REBUILD_MS = 300;
/** The side of the picture the shared context draws, in pixels. */
const DRAW_SIZE = 320;

/** How a shape is seen: the plane face on, the others from above and aside. */
const VIEWS: Record<PreviewShape, PreviewView> = {
  sphere: { yaw: 0.5, pitch: 0.3, distance: 4.2 },
  cube: { yaw: 0.6, pitch: 0.45, distance: 5 },
  plane: { yaw: 0, pitch: 0, distance: 3.6 },
};

/** What a Preview node shows: its picture, nothing linked yet, or a graph the GPU refused. */
export type NodePreviewState = 'shown' | 'empty' | 'error';

@Injectable()
export class NodePreviews implements OnDestroy {
  private readonly state = inject(ShaderGraphState);
  /** Each Preview node's state, by node id. */
  readonly states = signal<ReadonlyMap<string, NodePreviewState>>(new Map());
  /** Reads project images for texture properties (set by the window). */
  loadImage: PreviewImageLoader = () => Promise.reject(new Error('No image loader.'));

  private readonly canvases = new Map<string, HTMLCanvasElement>();
  /** The compiled graph each node's slot holds, to compile again only what changed. */
  private readonly shown = new Map<string, string>();
  private readonly moving = new Set<string>();
  private renderer: GraphPreviewRenderer | null | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private frame = 0;

  constructor() {
    effect(() => {
      const graph = this.state.graph();
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.rebuild(graph), REBUILD_MS);
    });
  }

  /** A Preview node's canvas is on the page. */
  attach(nodeId: string, canvas: HTMLCanvasElement): void {
    this.canvases.set(nodeId, canvas);
    this.redraw();
  }

  detach(nodeId: string): void {
    this.canvases.delete(nodeId);
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
    cancelAnimationFrame(this.frame);
    this.renderer?.destroy();
    this.renderer = null;
  }

  /** The shared context, made the first time a preview needs it (null without WebGL2). */
  private context(): GraphPreviewRenderer | null {
    if (this.renderer === undefined) {
      try {
        this.renderer = new GraphPreviewRenderer(document.createElement('canvas'), (uri) => this.loadImage(uri), () => this.redraw(), DRAW_SIZE);
      } catch {
        this.renderer = null;
      }
    }
    return this.renderer;
  }

  private rebuild(graph = this.state.graph()): void {
    const states = new Map<string, NodePreviewState>();
    const previews = graph.nodes.filter((n) => isPreviewNode(n) && !previewCollapsed(n));
    const renderer = previews.length ? this.context() : this.renderer;
    for (const node of previews) {
      const compiled = compilePreview(graph, node.id);
      states.set(node.id, compiled && renderer ? this.show(renderer, node.id, compiled) : 'empty');
      if (!compiled) this.drop(node.id);
    }
    for (const id of [...this.shown.keys()]) if (!states.has(id)) this.drop(id);
    this.states.set(states);
    this.redraw();
  }

  /** Puts a node's compiled graph in its slot, unless it is already there. */
  private show(renderer: GraphPreviewRenderer, nodeId: string, compiled: CompiledShaderGraph): NodePreviewState {
    const key = JSON.stringify(compiled);
    if (this.shown.get(nodeId) === key) return 'shown';
    this.shown.set(nodeId, key);
    if (renderer.setGraph(compiled, nodeId)) {
      this.drop(nodeId);
      this.shown.set(nodeId, key);
      return 'error';
    }
    if (GraphPreviewRenderer.moves(compiled)) this.moving.add(nodeId);
    else this.moving.delete(nodeId);
    return 'shown';
  }

  private drop(nodeId: string): void {
    this.renderer?.forget(nodeId);
    this.shown.delete(nodeId);
    this.moving.delete(nodeId);
  }

  /** Draws every preview on the page at the next frame, and again while one moves. */
  private redraw(): void {
    if (this.frame || !this.renderer) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      const renderer = this.renderer;
      if (!renderer) return;
      const nodes = new Map(this.state.graph().nodes.map((n) => [n.id, n]));
      let again = false;
      for (const [id, canvas] of this.canvases) {
        const node = nodes.get(id);
        if (!node || !canvas.isConnected || !renderer.select(id)) continue;
        const shape = previewShape(node);
        renderer.setShape(shape);
        renderer.draw(VIEWS[shape]);
        // Copied in the same task as the draw: the drawing buffer is not kept after it.
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(renderer.surface, 0, 0, canvas.width, canvas.height);
        }
        again ||= this.moving.has(id);
      }
      if (again) this.redraw();
    });
  }
}
