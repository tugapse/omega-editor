import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { ToastService } from '@editor/shell/toast/toast.service';
import { ProjectSettings, ProjectSettingsData } from 'src/runtime/project-settings';
import { scoped } from '../../i18n/i18n';
import { ProjectSettingsStore } from './project-settings-store';
import { SettingsProject } from './settings-project.service';

const tr = scoped('editor.project.project_settings');

/**
 * The open project's settings (2D or 3D, sorting layers, pixels per unit):
 * read when a project opens, applied to the engine, saved on change.
 */
@Injectable({ providedIn: 'root' })
export class ProjectSettingsService {
  private readonly store = inject(ProjectSettingsStore);
  private readonly project = inject(SettingsProject);
  private readonly toast = inject(ToastService);

  readonly settings = signal<ProjectSettings>(ProjectSettingsData.defaults());
  /** True once the open project's settings are read. */
  readonly ready = signal(false);
  /** They could not be read: changing them would lose what the file says. */
  readonly failed = signal(false);
  readonly is2D = computed(() => this.settings().dimension === '2d');

  private projectId: string | null = null;
  private path: string | null = null;
  private saving: Promise<void> = Promise.resolve();

  constructor() {
    effect(() => {
      const id = this.project.id();
      untracked(() => {
        if (id !== this.projectId) void this.reload();
      });
    });
  }

  async reload(): Promise<void> {
    const projectId = this.project.id();
    this.projectId = projectId;
    this.ready.set(false);
    this.failed.set(false);
    this.path = null;
    this.show(ProjectSettingsData.defaults());
    if (!projectId) return;
    try {
      const { settings, path } = await this.store.read(projectId);
      if (this.projectId !== projectId) return;
      this.path = path;
      this.show(settings);
      this.ready.set(true);
    } catch (error) {
      console.error("The project's settings could not be read.", error);
      if (this.projectId === projectId) this.failed.set(true);
    }
  }

  /** Changes some settings and saves them. */
  change(changes: Partial<ProjectSettings>): void {
    if (!this.ready()) return;
    const next = ProjectSettingsData.read({ ...this.settings(), ...changes });
    this.show(next);
    const projectId = this.projectId;
    if (!projectId) return;
    const path = this.path ?? undefined;
    this.saving = this.saving.then(async () => {
      try {
        await this.store.write(projectId, next, path);
      } catch (error) {
        console.error(error);
        this.toast.error(tr('error.not_saved'));
      }
    });
  }

  /** Waits for the last save. */
  flush(): Promise<void> {
    return this.saving;
  }

  private show(settings: ProjectSettings): void {
    this.settings.set(settings);
    ProjectSettingsData.apply(settings);
  }
}
