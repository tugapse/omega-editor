import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import { InputActionType, InputSettingsData } from 'src/runtime/input-settings';
import { scoped } from '../../../i18n/i18n';
import { ProjectSettingsService } from '../project-settings.service';
import { ActionRow } from './action-row/action-row';
import { ControllerMonitor } from './controller-monitor';
import { ControllersSection } from './controllers-section/controllers-section';
import { GeneralSection } from './general-section/general-section';
import { InputEdits } from './input-edits';
import { InputSettingsState } from './input-settings-state';

const tr = scoped('editor.project.input_settings');

/** Settings ▸ Input: the game's actions and the keys, buttons and sticks that do them. */
@Component({
  selector: 'editor-input-settings-page',
  imports: [ActionRow, ControllersSection, GeneralSection],
  providers: [ControllerMonitor],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './input-settings-page.html',
  styleUrls: ['../../inspectors/settings/settings.scss', './input-settings-page.scss'],
})
export class InputSettingsPage {
  protected readonly tr = tr;
  protected readonly project = inject(ProjectSettingsService);
  private readonly state = inject(InputSettingsState);
  protected readonly types: readonly InputActionType[] = ['button', 'axis', 'vector2'];

  protected readonly maps = computed(() => Object.keys(this.state.config().maps));
  /** The map shown: the one picked while it is there, or the first. */
  protected readonly shown = linkedSignal<string[], string>({
    source: this.maps,
    computation: (maps, before) => (before && maps.includes(before.value) ? before.value : (maps[0] ?? '')),
  });
  protected readonly map = computed(() => this.state.config().maps[this.shown()] ?? null);

  protected addMap(): void {
    const before = this.maps();
    this.state.set(InputEdits.addMap(this.state.config(), tr('label.new_map')));
    this.shown.set(this.maps().find((m) => !before.includes(m)) ?? this.shown());
  }

  protected renameMap(event: Event): void {
    const box = event.target as HTMLInputElement, next = InputEdits.name(box.value);
    if (this.state.set(InputEdits.renameMap(this.state.config(), this.shown(), next))) this.shown.set(next);
    else box.value = this.shown();
  }

  protected removeMap(): void {
    this.state.set(InputEdits.removeMap(this.state.config(), this.shown()));
  }

  protected setEnabled(event: Event): void {
    this.state.set(InputEdits.setEnabled(this.state.config(), this.shown(), (event.target as HTMLInputElement).checked));
  }

  protected addAction(type: InputActionType): void {
    this.state.set(InputEdits.addAction(this.state.config(), this.shown(), tr(`label.new_${type}`), type));
  }

  /** The maps a new project has, for one left with none. */
  protected useDefaults(): void {
    this.state.set({ ...this.state.config(), maps: InputSettingsData.defaults().maps });
  }
}
