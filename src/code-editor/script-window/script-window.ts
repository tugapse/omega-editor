import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { WindowService } from '@editor/shell/window/window.service';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { scoped } from '../../i18n/i18n';
import { VisualScriptFilesService } from '@editor/visual-script/files/visual-script-files.service';
import { AssetCodeService, ScriptFile } from '../asset-code.service';
import { MonacoService } from '../monaco.service';
import { ScriptBuildService } from '../script-build.service';
import { ScriptPaths } from '../script-paths';

const tr = scoped('code_editor.script_window.script_window');

/** Where the window is in saving and compiling. */
type ScriptWindowStatus = 'loading' | 'ready' | 'saving' | 'saved' | 'error';

/**
 * One script in a window over the scene: the code and Save, without the
 * workspace's tree and tabs. The project's other scripts are loaded too, so
 * imports and types check as in the code workspace.
 */
@Component({
  selector: 'app-script-window',
  templateUrl: './script-window.html',
  styleUrl: './script-window.scss',
  // Ctrl+S here saves the script, not the scene behind it.
  host: { '(keydown)': 'onKey($event)', 'data-saves-itself': '' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScriptWindow implements AfterViewInit, OnDestroy {
  protected readonly tr = tr;

  /** The project the script belongs to. */
  @Input({ required: true }) projectId!: string;
  /** The script's path as ScriptPaths has it (e.g. "cars/Car.ts"). */
  @Input({ required: true }) path!: string;

  @ViewChild('host', { static: true }) private host!: ElementRef<HTMLElement>;

  private readonly monaco = inject(MonacoService);
  private readonly code = inject(AssetCodeService);
  private readonly visualScripts = inject(VisualScriptFilesService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly builds = inject(ScriptBuildService);

  protected readonly status = signal<ScriptWindowStatus>('loading');
  protected readonly message = signal('');
  protected readonly dirty = signal(false);
  protected readonly errors = signal(0);

  private editor: any;
  private script?: ScriptFile;
  private held: string[] = [];
  private changes?: { dispose(): void };
  private closed = false;

  /**
   * Opens a script in a window, or brings its window to the front.
   * @param windows The editor's windows.
   * @param projectId The project.
   * @param path The script's path as ScriptPaths has it.
   */
  static open(windows: WindowService, projectId: string, path: string): void {
    windows.openOnceWhere(
      { component: ScriptWindow, kind: 'script', title: path.split('/').pop() ?? path, iconName: 'fa-code', footer: ScriptPaths.toVirtual(path), inputs: { projectId, path } },
      (w) => w.component === ScriptWindow && w.inputs?.['projectId'] === projectId && w.inputs?.['path'] === path,
    );
  }

  ngAfterViewInit(): void {
    this.monaco.loadDependencies(() => void this.load());
  }

  /** Whether the window may close; asks first when there are unsaved changes. */
  canClose(): boolean | Promise<boolean> {
    return !this.dirty() || this.confirmation.confirmDiscard(tr('question.discard_changes', { path: this.path }));
  }

  /** Saves the script, checks the project's types and compiles it. */
  async save(): Promise<void> {
    if (!this.script || !this.editor || this.status() === 'saving') return;
    this.status.set('saving');
    const text = this.editor.getModel().getValue();
    try {
      await this.code.saveScript(this.projectId, this.script, text);
    } catch (err) {
      console.error(err);
      return this.show('error', tr('error.could_not_save', { path: this.path }));
    }
    this.dirty.set(false);
    const typeErrors = await this.monaco.typeErrors(ScriptPaths.toCheck(this.held.map(ScriptPaths.fromVirtual), [this.path]).map(ScriptPaths.toVirtual));
    if (typeErrors.length) {
      const first = typeErrors[0];
      return this.show('error', tr('error.type_errors', { count: typeErrors.length, path: first.path, line: first.line, text: first.text }));
    }
    const problem = await this.builds.build(this.projectId);
    if (problem) return this.show('error', tr('error.build_failed', { path: problem.path ?? '', line: problem.line, text: problem.text }));
    this.show('saved', tr('status.saved_and_compiled'));
  }

  /** Ctrl+S outside the text (the text has its own, from Monaco, which marks the event as handled). */
  protected onKey(event: KeyboardEvent): void {
    if (event.defaultPrevented || !(event.ctrlKey || event.metaKey) || event.altKey || event.key.toLowerCase() !== 's') return;
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) void this.save();
  }

  private async load(): Promise<void> {
    try {
      const [scripts, vscripts, typings] = await Promise.all([
        this.code.readScripts(this.projectId),
        this.visualScripts.readCompiledScripts(this.projectId).catch(() => []),
        this.code.engineTypings(),
      ]);
      if (this.closed) return;
      this.monaco.updateIntelliSenseDefinitions(
        'file:///node_modules/@types/omega-game-engine/index.d.ts',
        `declare module 'omega-game-engine' {\n${typings}\n}`,
      );
      this.script = scripts.find((s) => s.path === this.path);
      if (!this.script) return this.show('error', tr('error.script_missing', { path: ScriptPaths.toVirtual(this.path) }));
      for (const s of scripts) {
        this.monaco.retainModel(ScriptPaths.toVirtual(s.path), s.content);
        this.held.push(ScriptPaths.toVirtual(s.path));
      }
      for (const vs of vscripts) {
        if (!vs.code || scripts.some((s) => s.path === vs.path)) continue;
        this.monaco.retainModel(ScriptPaths.toVirtual(vs.path), vs.code);
        this.held.push(ScriptPaths.toVirtual(vs.path));
      }
      this.editor = this.monaco.createScriptEditor(
        this.host.nativeElement,
        () => void this.save(),
        (errors) => this.errors.set(errors),
      );
      const model = this.monaco.createOrGetModel(ScriptPaths.toVirtual(this.path), this.script.content, 'typescript');
      this.editor.setModel(model);
      this.changes = model.onDidChangeContent(() => this.dirty.set(true));
      this.show('ready', '');
    } catch (err) {
      console.error(err);
      this.show('error', tr('error.could_not_load', { path: this.path }));
    }
  }

  private show(status: ScriptWindowStatus, message: string): void {
    this.status.set(status);
    this.message.set(message);
  }

  ngOnDestroy(): void {
    this.closed = true;
    this.changes?.dispose();
    // Unsaved edits are dropped: another holder of the model sees the saved text.
    if (this.dirty() && this.script) this.editor?.getModel()?.setValue(this.script.content);
    if (this.editor) this.monaco.disposeScriptEditor(this.editor);
    for (const path of this.held) this.monaco.releaseModel(path);
  }
}
