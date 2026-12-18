import { ChangeDetectionStrategy, Component, computed, HostListener, inject, input, linkedSignal, output } from '@angular/core';
import { ClassType } from 'omega-game-engine';
import { ScriptMetadata } from 'src/code-editor/script-metadata-literal';
import { ScriptSettings, ScriptSettingsService } from '../../script-settings.service';
import { scoped } from '../../../../../i18n/i18n';

const tr = scoped('editor.asset_explorer.script_settings.script_settings_dialog');

/** The settings of a script: how its behaviour is registered and listed. They are saved in its code. */
@Component({
  selector: 'app-script-settings-dialog',
  templateUrl: './script-settings-dialog.html',
  styleUrl: './script-settings-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScriptSettingsDialog {
  protected readonly tr = tr;
  protected readonly types = [ClassType.EntityBehaviour, ClassType.RenderBehaviour];
  private readonly scripts = inject(ScriptSettingsService);

  readonly settings = input.required<ScriptSettings>();
  readonly busy = input(false);

  readonly save = output<ScriptMetadata>();
  readonly openCode = output<void>();
  readonly closed = output<void>();

  /** The metadata as saved, or null when it cannot be edited here. */
  protected readonly saved = computed(() => {
    const { state } = this.settings();
    return state.kind === 'ready' || state.kind === 'missing' ? state.metadata : null;
  });
  protected readonly draft = linkedSignal(() => this.saved());

  /** Why the name cannot be used, or null. */
  protected readonly nameError = computed(() => {
    const name = this.draft()?.name.trim();
    if (name === undefined) return null;
    if (!name) return tr('error.name_required');
    return this.scripts.isTaken(name, this.saved()!.name) ? tr('error.name_taken', { name }) : null;
  });
  /** Scenes keep the registered name: a new one loses them. */
  protected readonly renamed = computed(
    () => this.settings().state.kind === 'ready' && this.draft()?.name.trim() !== this.saved()?.name,
  );

  /** Changes part of the draft. */
  protected edit(change: Partial<ScriptMetadata>): void {
    this.draft.update((draft) => draft && { ...draft, ...change });
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const draft = this.draft();
    if (!draft || this.nameError() || this.busy()) return;
    this.save.emit({ ...draft, name: draft.name.trim(), path: draft.path.trim(), description: draft.description.trim() });
  }

  @HostListener('keydown', ['$event'])
  protected onKey(event: KeyboardEvent): void {
    // The explorer behind has its own keys (Del, F2, Ctrl+D...).
    event.stopPropagation();
    if (event.key === 'Escape' && !this.busy()) this.closed.emit();
  }
}
