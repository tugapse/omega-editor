import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, input, signal } from '@angular/core';
import { WindowService } from '@editor/shell/window/window.service';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { PaneResizer } from '@editor/shell/workspace/pane-resizer';
import { WorkspaceLayoutService } from '@editor/shell/docking/workspace-layout.service';
import { GraphPreview } from '../../preview/graph-preview';
import { PreviewImageLoader } from '../../preview/graph-preview-renderer';
import { ShaderGraphFilesService } from '../../files/shader-graph-files.service';
import { glslType } from '../../model/port-types';
import { tr } from '../../shader-graph.i18n';
import { UserNode, UserPort, userNodeProblems } from '../user-node';
import { UserNodeFile } from '../user-node-file';
import { tryUserNode } from '../user-node-check';
import { UserNodeFileRef, UserNodesService } from '../user-nodes.service';
import { GlslEditor } from './glsl-editor';
import { UserNodePorts } from './user-node-ports';

type Status = 'loading' | 'ready' | 'saving' | 'failed';

/**
 * A node the user writes for shader graphs, in a window: its name, its ports,
 * its GLSL, and a preview of one of its outputs, tried as it is typed. Saving
 * writes the file and compiles again the graphs that use it.
 */
@Component({
  selector: 'editor-user-node-window',
  imports: [GlslEditor, UserNodePorts, GraphPreview, PaneResizer],
  templateUrl: './user-node-window.html',
  styleUrl: './user-node-window.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(keydown)': 'onKey($event)', 'data-saves-itself': '' },
})
export class UserNodeWindow implements OnInit, OnDestroy {
  protected readonly tr = tr;
  protected readonly layout = inject(WorkspaceLayoutService);
  private readonly nodes = inject(UserNodesService);
  private readonly graphFiles = inject(ShaderGraphFilesService);
  private readonly confirmation = inject(ConfirmationService);

  readonly projectId = input.required<string>();
  readonly file = input.required<UserNodeFileRef>();

  protected readonly status = signal<Status>('loading');
  protected readonly node = signal<UserNode | null>(null);
  private readonly saved = signal('');
  protected readonly shown = signal('');
  protected readonly notice = signal<string | null>(null);
  private noticeTimer: ReturnType<typeof setTimeout> | undefined;
  /** A context of its own to compile the node in, to find its errors. */
  private readonly gl = document.createElement('canvas').getContext('webgl2');

  protected readonly dirty = computed(() => !!this.node() && UserNodeFile.write(this.node()!) !== this.saved());
  /** The output the preview shows: the chosen one, or the first. */
  protected readonly output = computed(() => {
    const outputs = this.node()?.outputs ?? [];
    return outputs.find((p) => p.id === this.shown())?.id ?? outputs[0]?.id ?? '';
  });
  protected readonly trial = computed(() => {
    const node = this.node();
    return node ? tryUserNode(this.gl, this.file().id, node, this.output()) : null;
  });
  protected readonly problems = computed(() => {
    const node = this.node();
    if (!node) return [];
    const own = userNodeProblems(node).map((p) => tr(`user_error.${p.code}`, p.args));
    const trial = this.trial();
    if (own.length || !trial) return own;
    return [
      ...trial.problems.map((p) => tr(`error.${p.code}`, p.args)),
      ...trial.errors.map((e) => (e.line ? tr('status.glsl_error_line', { line: e.line, text: e.text }) : e.text)),
    ];
  });
  /** How the function reads, above the code: its parameters are the ports. */
  protected readonly signature = computed(() => {
    const node = this.node();
    if (!node) return '';
    const params = [
      ...node.inputs.map((p) => `${glslType(p.type)} ${p.id}`),
      ...node.outputs.map((p) => `out ${glslType(p.type)} ${p.id}`),
    ];
    return `void node(${params.join(', ')}) {`;
  });

  protected readonly loadImage: PreviewImageLoader = (uri) => this.graphFiles.blob(this.projectId(), uri);

  /**
   * Opens a node in a window, or brings its window to the front.
   * @param windows The editor's windows.
   * @param projectId The project.
   * @param file The node's file.
   */
  static open(windows: WindowService, projectId: string, file: UserNodeFileRef): void {
    windows.openOnceWhere(
      { component: UserNodeWindow, kind: 'user-node', title: file.path.split('/').pop() ?? file.path, iconName: 'fa-puzzle-piece', footer: file.path, inputs: { projectId, file } },
      (w) => w.component === UserNodeWindow && (w.inputs?.['file'] as UserNodeFileRef | undefined)?.id === file.id,
    );
  }

  ngOnInit(): void {
    void this.load();
  }

  ngOnDestroy(): void {
    clearTimeout(this.noticeTimer);
    this.gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }

  /** Whether the window may close; asks first when there are unsaved changes. */
  canClose(): boolean | Promise<boolean> {
    return !this.dirty() || this.confirmation.confirmDiscard(tr('question.discard_changes', { path: this.file().path }));
  }

  private async load(): Promise<void> {
    try {
      const node = await this.nodes.read(this.projectId(), this.file().id);
      this.node.set(node);
      this.saved.set(UserNodeFile.write(node));
      this.status.set('ready');
    } catch (error) {
      console.error('[UserNodeWindow]', error);
      this.status.set('failed');
    }
  }

  protected edit(change: Partial<UserNode>): void {
    const node = this.node();
    if (node) this.node.set({ ...node, ...change });
  }

  protected setPorts(side: 'inputs' | 'outputs', ports: UserPort[]): void {
    this.edit({ [side]: ports });
  }

  /** Writes the node, and compiles again the graphs that use it. */
  protected async save(): Promise<void> {
    const node = this.node();
    if (!node || this.status() !== 'ready') return;
    this.status.set('saving');
    try {
      const graphs = await this.nodes.save(this.projectId(), this.file(), node);
      this.saved.set(UserNodeFile.write(node));
      this.show(graphs ? tr('status.saved_graphs_compiled', { count: graphs }) : tr('status.saved'));
    } catch (error) {
      console.error('[UserNodeWindow]', error);
      this.show(tr('error.save_failed', { path: this.file().path }));
    }
    this.status.set('ready');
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
