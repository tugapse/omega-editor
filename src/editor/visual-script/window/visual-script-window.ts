import { AfterViewInit, ChangeDetectionStrategy, Component, OnDestroy, computed, inject, input, signal, viewChild } from '@angular/core';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { EditorSettingsService } from '@editor/core/editor.settings';
import { WindowService } from '@editor/shell/window/window.service';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { ScriptBuildService } from 'src/code-editor/script-build.service';
import { NodeGraphCanvas } from '../../node-graph/canvas/graph-canvas';
import { GRAPH_CANVAS_HOST } from '../../node-graph/canvas/graph-canvas-host';
import { VisualScriptFile, VisualScriptFilesService } from '../files/visual-script-files.service';
import { VsNodeProperties } from '../properties/vs-node-properties';
import { VisualScriptState } from '../state/visual-script.state';
import { SpawnVariableNode, VsVariablesPanel } from '../variables/vs-variables-panel';
import { tr } from '../visual-script.i18n';

type Status = 'loading' | 'ready' | 'saving' | 'failed';

/**
 * Visual Scripting window: variables panel, shared node-graph canvas, node
 * properties, live read-only TypeScript preview, and save+bundle integration.
 */
@Component({
  selector: 'editor-visual-script-window',
  imports: [NodeGraphCanvas, VsVariablesPanel, VsNodeProperties],
  providers: [VisualScriptState, { provide: GRAPH_CANVAS_HOST, useExisting: VisualScriptState }],
  templateUrl: './visual-script-window.html',
  styleUrl: './visual-script-window.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(keydown)': 'onKey($event)', 'data-saves-itself': '' },
})
export class VisualScriptWindow implements AfterViewInit, OnDestroy {
  protected readonly tr = tr;
  protected readonly state = inject(VisualScriptState);
  private readonly files = inject(VisualScriptFilesService);
  private readonly explorer = inject(AssetsExplorerService);
  private readonly builds = inject(ScriptBuildService);
  private readonly editorSettings = inject(EditorSettingsService);
  private readonly confirmation = inject(ConfirmationService);

  readonly projectId = input.required<string>();
  readonly file = input.required<VisualScriptFile>();

  protected readonly status = signal<Status>('loading');
  protected readonly notice = signal<string | null>(null);
  protected readonly showCode = signal(true);
  protected readonly debugScripts = signal(Boolean(this.editorSettings.settings.visualScripting?.emitDebugScripts));
  private readonly canvas = viewChild(NodeGraphCanvas);
  private noticeTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly problemCount = computed(() => this.state.result().problems.length);

  static open(windows: WindowService, projectId: string, file: VisualScriptFile): void {
    windows.openOnceWhere(
      {
        component: VisualScriptWindow,
        kind: 'visual-script',
        title: file.path.split('/').pop() ?? file.path,
        iconName: 'fa-code-branch',
        footer: file.path,
        inputs: { projectId, file },
      },
      (w) => w.component === VisualScriptWindow && (w.inputs?.['file'] as VisualScriptFile | undefined)?.id === file.id,
    );
  }

  ngAfterViewInit(): void {
    void this.load();
  }

  ngOnDestroy(): void {
    clearTimeout(this.noticeTimer);
  }

  canClose(): boolean | Promise<boolean> {
    return !this.state.dirty() || this.confirmation.confirmDiscard(tr('question.discard_changes', { path: this.file().path }));
  }

  private async load(): Promise<void> {
    try {
      const graph = await this.files.load(this.projectId(), this.file());
      this.state.load(graph, VisualScriptFilesService.defaultClassName(this.file().path));
      this.status.set('ready');
      requestAnimationFrame(() => this.canvas()?.frame());
    } catch (error) {
      console.error('[VisualScriptWindow]', error);
      this.status.set('failed');
    }
  }

  protected async save(): Promise<void> {
    if (this.status() !== 'ready') return;
    this.status.set('saving');
    const graph = this.state.graph();
    try {
      await this.files.save(this.projectId(), this.file(), graph);
      void this.explorer.refresh();
      if (this.state.graph() === graph) this.state.markSaved();
      if (this.state.result().code) {
        const problem = await this.builds.build(this.projectId());
        this.show(problem ? tr('error.build_failed', { text: problem.text }) : tr('status.saved_and_compiled'));
      } else {
        this.show(tr('status.saved_not_compiled'));
      }
    } catch (error) {
      console.error('[VisualScriptWindow]', error);
      this.show(tr('error.save_failed', { path: this.file().path }));
    }
    this.status.set('ready');
  }

  protected async toggleDebugScripts(enabled: boolean): Promise<void> {
    this.debugScripts.set(enabled);
    this.editorSettings.settings.visualScripting = { emitDebugScripts: enabled };
    this.editorSettings.apply();
    if (!enabled) {
      await this.files.cleanDebugScripts(this.projectId()).catch(() => undefined);
      void this.explorer.refresh();
      this.show(tr('status.debug_scripts_cleaned'));
    } else {
      const problem = await this.builds.build(this.projectId());
      void this.explorer.refresh();
      this.show(problem ? tr('error.build_failed', { text: problem.text }) : tr('status.debug_scripts_emitted'));
    }
  }

  protected async convertToScript(): Promise<void> {
    const code = this.state.result().code;
    if (!code) return;
    try {
      const created = await this.files.convertToScript(this.projectId(), this.file(), code);
      void this.explorer.refresh();
      this.show(tr('status.converted_to_ts', { path: created.path }));
    } catch (error) {
      console.error('[VisualScriptWindow]', error);
      this.show(tr('error.save_failed', { path: this.file().path }));
    }
  }

  protected spawnVariable(req: SpawnVariableNode): void {
    const at = this.canvas()?.centreInCanvas() ?? { x: 260, y: 180 };
    this.state.addNode(req.kind === 'get' ? 'var.get' : 'var.set', at.x, at.y, { variable: req.variableId });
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
