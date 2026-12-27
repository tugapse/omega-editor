import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { EditorSettingsService } from '@editor/core/editor.settings';
import { EditorStateService } from '@editor/core/editor-state.service';
import { VisualScriptFilesService } from '@editor/visual-script/files/visual-script-files.service';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.settings_window');

/** Editor settings page for Visual Scripting build/debug options. */
@Component({
  selector: 'editor-visual-scripting-section',
  template: `
    <h3>{{ tr('section.visual_scripting') }}</h3>
    <label class="toggle">
      <input type="checkbox" [checked]="emitDebug()" (change)="toggle($any($event.target).checked)" />
      <span>{{ tr('label.emit_debug_vscripts') }}</span>
    </label>
    <p class="hint">{{ tr('description.emit_debug_vscripts') }}</p>
    <div class="actions">
      <button type="button" (click)="clean()" [disabled]="busy() || !projectId()">
        <i class="fa-solid fa-broom"></i>{{ tr('button.clean_debug_vscripts') }}
      </button>
      @if (status()) {
        <span class="status">{{ status() }}</span>
      }
    </div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 10px; max-width: 520px; }
    h3 { margin: 0 0 4px; font-size: 14px; }
    .toggle { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13px; }
    .hint { margin: 0; opacity: 0.7; font-size: 12px; line-height: 1.45; }
    .actions { display: flex; align-items: center; gap: 10px; margin-top: 4px; }
    button {
      display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px;
      border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 4px;
      background: rgba(255, 255, 255, 0.06); color: inherit; cursor: pointer; font: inherit; font-size: 12px;
      &:hover:not(:disabled) { background: rgba(255, 255, 255, 0.14); }
      &:disabled { opacity: 0.45; cursor: default; }
    }
    .status { font-size: 12px; opacity: 0.8; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VisualScriptingSection {
  protected readonly tr = tr;
  private readonly settings = inject(EditorSettingsService);
  private readonly editorState = inject(EditorStateService);
  private readonly files = inject(VisualScriptFilesService);
  private readonly explorer = inject(AssetsExplorerService);

  protected readonly emitDebug = signal(Boolean(this.settings.settings.visualScripting?.emitDebugScripts));
  protected readonly busy = signal(false);
  protected readonly status = signal('');
  protected readonly projectId = () => this.editorState.activeProject()?.id ?? null;

  protected toggle(checked: boolean): void {
    this.emitDebug.set(checked);
    this.settings.settings.visualScripting = { emitDebugScripts: checked };
    this.settings.apply();
    if (!checked) void this.clean();
  }

  protected async clean(): Promise<void> {
    const projectId = this.projectId();
    if (!projectId) return;
    this.busy.set(true);
    try {
      await this.files.cleanDebugScripts(projectId);
      void this.explorer.refresh();
      this.status.set(tr('status.debug_vscripts_cleaned'));
    } finally {
      this.busy.set(false);
    }
  }
}
