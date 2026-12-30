import { AfterViewInit, ChangeDetectionStrategy, Component, OnDestroy, computed, inject, input, signal, viewChild } from '@angular/core';
import { WindowService } from '@editor/shell/window/window.service';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { PaneResizer } from '@editor/shell/workspace/pane-resizer';
import { WorkspaceLayoutService } from '@editor/shell/docking/workspace-layout.service';
import { EditorService } from '@editor/core/editor.service';
import { OUTPUT_NODE } from '../nodes/output-node';
import { ShaderGraphState } from '../state/shader-graph.state';
import { NodePreviews } from '../preview/node-previews';
import { ShaderGraphFile, ShaderGraphFilesService } from '../files/shader-graph-files.service';
import { ShaderGraphThumbnails } from '../files/shader-graph-thumbnails.service';
import { refreshShaderGraph } from '../scene/shader-graph-scene';
import { GraphCanvas } from '../canvas/graph-canvas';
import { NodeProperties, TextureOption } from '../properties/node-properties';
import { GraphPreview } from '../preview/graph-preview';
import { PreviewImageLoader } from '../preview/graph-preview-renderer';
import { tr } from '../shader-graph.i18n';
import { UserNodesService } from '../user-nodes/user-nodes.service';
import { UserNode, userNodeType } from '../user-nodes/user-node';
import { UserNodeFile } from '../user-nodes/user-node-file';

/** What the window edits: a shader graph, or a subgraph (a `.shadernode` made of a graph). */
export type GraphWindowKind = 'graph' | 'subgraph';

type Status = 'loading' | 'ready' | 'saving' | 'failed';

/**
 * A shader graph in a window: the canvas, the selected node's properties and
 * a preview. Saving writes the graph and, when it compiles, the .shader.json
 * the game reads; the scene's materials that use it are drawn again.
 */
@Component({
  selector: 'editor-shader-graph-window',
  imports: [GraphCanvas, NodeProperties, GraphPreview, PaneResizer],
  providers: [ShaderGraphState, NodePreviews],
  templateUrl: './shader-graph-window.html',
  styleUrl: './shader-graph-window.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(keydown)': 'onKey($event)', 'data-saves-itself': '' },
})
export class ShaderGraphWindow implements AfterViewInit, OnDestroy {
  protected readonly tr = tr;
  protected readonly state = inject(ShaderGraphState);
  protected readonly layout = inject(WorkspaceLayoutService);
  private readonly files = inject(ShaderGraphFilesService);
  private readonly thumbnails = inject(ShaderGraphThumbnails);
  private readonly userNodes = inject(UserNodesService);
  private readonly editor = inject(EditorService);
  private readonly confirmation = inject(ConfirmationService);

  readonly projectId = input.required<string>();
  readonly file = input.required<ShaderGraphFile>();
  readonly kind = input<GraphWindowKind>('graph');
  /** A subgraph's name and description, kept in its file with the graph. */
  protected readonly subgraphName = signal('');
  protected readonly subgraphDescription = signal('');

  protected readonly status = signal<Status>('loading');
  protected readonly notice = signal<string | null>(null);
  protected readonly images = signal<TextureOption[]>([]);
  private readonly canvas = viewChild(GraphCanvas);
  private noticeTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly mode = computed(() => {
    const output = this.state.graph().nodes.find((n) => n.type === OUTPUT_NODE.type);
    return output?.values['mode'] === 'unlit' ? 'unlit' : 'lit';
  });

  protected readonly problemCount = computed(() => this.state.result().problems.length);

  protected readonly loadImage: PreviewImageLoader = (uri) => this.files.blob(this.projectId(), uri);

  constructor() {
    // The Preview nodes' pictures read the same images.
    inject(NodePreviews).loadImage = this.loadImage;
  }

  /**
   * Opens a graph in a window, or brings its window to the front.
   * @param windows The editor's windows.
   * @param projectId The project.
   * @param file The graph.
   * @param kind A shader graph, or a subgraph.
   */
  static open(windows: WindowService, projectId: string, file: ShaderGraphFile, kind: GraphWindowKind = 'graph'): void {
    const iconName = kind === 'subgraph' ? 'fa-cubes' : 'fa-diagram-project';
    windows.openOnceWhere(
      { component: ShaderGraphWindow, kind: 'shader-graph', title: file.path.split('/').pop() ?? file.path, iconName, footer: file.path, inputs: { projectId, file, kind } },
      (w) => w.component === ShaderGraphWindow && (w.inputs?.['file'] as ShaderGraphFile | undefined)?.id === file.id,
    );
  }

  ngAfterViewInit(): void {
    void this.load();
  }

  ngOnDestroy(): void {
    clearTimeout(this.noticeTimer);
  }

  /** Whether the window may close; asks first when there are unsaved changes. */
  canClose(): boolean | Promise<boolean> {
    return !this.state.dirty() || this.confirmation.confirmDiscard(tr('question.discard_changes', { path: this.file().path }));
  }

  private async load(): Promise<void> {
    try {
      // The project's own nodes first: the graph's links to their ports are checked as it is read.
      await this.userNodes.load(this.projectId(), true);
      if (this.kind() === 'subgraph') {
        const node = await this.userNodes.read(this.projectId(), this.file().id);
        this.subgraphName.set(node.name);
        this.subgraphDescription.set(node.description);
        this.state.subgraphType.set(userNodeType(this.file().id));
        this.state.load(node.graph ?? { nodes: [], links: [] });
      } else {
        this.state.load(await this.files.load(this.projectId(), this.file()));
      }
      this.status.set('ready');
      requestAnimationFrame(() => this.canvas()?.frame());
    } catch (error) {
      console.error('[ShaderGraphWindow]', error);
      this.status.set('failed');
      return;
    }
    this.files.images(this.projectId()).then((list) => this.images.set(list), () => undefined);
  }

  /** Saves the graph and its compiled file, and redraws the scene's materials that use it. */
  protected async save(): Promise<void> {
    if (this.status() !== 'ready') return;
    this.status.set('saving');
    if (this.kind() === 'subgraph') {
      await this.saveSubgraph();
      this.status.set('ready');
      return;
    }
    const graph = this.state.graph();
    const compiled = this.state.result().compiled;
    try {
      const uri = await this.files.save(this.projectId(), this.file(), graph, compiled);
      if (this.state.graph() === graph) this.state.markSaved();
      if (uri && compiled) await refreshShaderGraph(this.editor.gl, this.editor.scene, uri, compiled);
      if (compiled) void this.thumbnails.take(this.projectId(), this.file().id, compiled);
      this.show(compiled ? tr('status.saved') : tr('status.saved_not_compiled'));
    } catch (error) {
      console.error('[ShaderGraphWindow]', error);
      this.show(tr('error.save_failed', { path: this.file().path }));
    }
    this.status.set('ready');
  }

  /** Writes the subgraph's file, and compiles again the graphs that use it. */
  private async saveSubgraph(): Promise<void> {
    const graph = this.state.graph();
    const node: UserNode = UserNodeFile.subgraph(this.subgraphName().trim() || this.fileName(), this.subgraphDescription().trim(), graph);
    try {
      const count = await this.userNodes.save(this.projectId(), this.file(), node);
      if (this.state.graph() === graph) this.state.markSaved();
      this.show(count ? tr('status.saved_graphs_compiled', { count }) : tr('status.saved'));
    } catch (error) {
      console.error('[ShaderGraphWindow]', error);
      this.show(tr('error.save_failed', { path: this.file().path }));
    }
  }

  private fileName(): string {
    return (this.file().path.split('/').pop() ?? '').replace(/\.shadernode$/i, '');
  }

  /** A subgraph's name or description changed: unsaved until Save. */
  protected setSubgraphText(field: 'name' | 'description', value: string): void {
    (field === 'name' ? this.subgraphName : this.subgraphDescription).set(value);
    this.state.markDirty();
  }

  protected setMode(mode: string): void {
    const output = this.state.graph().nodes.find((n) => n.type === OUTPUT_NODE.type);
    if (output) this.state.setValue(output.id, 'mode', mode);
  }

  protected addNode(): void {
    this.canvas()?.openPaletteAtCentre();
  }

  protected frame(): void {
    this.canvas()?.frame();
  }

  protected show(text: string): void {
    this.notice.set(text);
    clearTimeout(this.noticeTimer);
    this.noticeTimer = setTimeout(() => this.notice.set(null), 3500);
  }

  protected onKey(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      event.stopPropagation();
      void this.save();
    }
  }
}
