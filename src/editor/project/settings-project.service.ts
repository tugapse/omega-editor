import { computed, inject, Injectable, signal } from '@angular/core';
import { EditorStateService } from '@editor/core/editor-state.service';

/** The project whose settings are read and changed: the one open in the editor, unless the home page shows another's. */
@Injectable({ providedIn: 'root' })
export class SettingsProject {
  private readonly state = inject(EditorStateService);
  private readonly shown = signal<string | null>(null);

  readonly id = computed(() => this.shown() ?? this.state.activeProject()?.id ?? null);

  /** Takes the settings of a project that is not open; null goes back to the open one. */
  show(projectId: string | null): void {
    this.shown.set(projectId);
  }
}
