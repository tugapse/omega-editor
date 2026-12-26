import { computed, inject, Injectable } from '@angular/core';
import { InputMapConfig } from 'omega-game-engine';
import { ProjectSettingsService } from '../project-settings.service';

/** The project's input as the settings page shows and changes it. */
@Injectable({ providedIn: 'root' })
export class InputSettingsState {
  private readonly project = inject(ProjectSettingsService);

  readonly config = computed(() => this.project.settings().input);

  /** Saves a changed config; the same one changes nothing. False: nothing was changed. */
  set(next: InputMapConfig): boolean {
    if (next === this.config()) return false;
    this.project.change({ input: next });
    return true;
  }
}
