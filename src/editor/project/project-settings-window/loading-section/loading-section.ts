import { ChangeDetectionStrategy, Component, effect, inject, signal, untracked } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { ToastService } from '@editor/shell/toast/toast.service';
import { GameAssets } from 'src/game-build/game-assets';
import { GameScene } from 'src/game-build/game-format';
import { LoadingSettings, LoadingSettingsData } from 'src/runtime/loading-settings';
import { scoped } from '../../../../i18n/i18n';
import { LoadingScreenService } from '../../loading-screen/loading-screen.service';
import { ProjectSettingsService } from '../../project-settings.service';
import { SettingsProject } from '../../settings-project.service';

const tr = scoped('editor.project.project_settings_window');

/** Project settings ▸ Loading screen: which scene it is, and the scenes that load without it. */
@Component({
  selector: 'editor-project-loading-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './loading-section.html',
  styleUrls: ['../../../inspectors/settings/settings.scss'],
})
export class ProjectLoadingSection {
  protected readonly tr = tr;
  protected readonly project = inject(ProjectSettingsService);
  private readonly current = inject(SettingsProject);
  private readonly assets = inject(AssetService);
  private readonly screens = inject(LoadingScreenService);
  private readonly toast = inject(ToastService);

  protected readonly scenes = signal<GameScene[]>([]);
  protected readonly making = signal(false);

  constructor() {
    effect(() => {
      const id = this.current.id();
      untracked(() => void this.list(id));
    });
  }

  protected get loading(): LoadingSettings {
    return this.project.settings().loading;
  }

  protected isScreen(scene: GameScene): boolean {
    return LoadingSettingsData.uri(scene.id) === this.loading.scene;
  }

  /** The scenes that can be loaded with it. */
  protected others(): GameScene[] {
    return this.scenes().filter((s) => !this.isScreen(s));
  }

  /** The scene chosen is no longer in the project. */
  protected gone(): boolean {
    return !!this.loading.scene && this.scenes().length > 0 && !this.scenes().some((s) => this.isScreen(s));
  }

  protected shows(scene: GameScene): boolean {
    return !this.loading.without.includes(LoadingSettingsData.uri(scene.id));
  }

  protected pick(event: Event): void {
    const id = (event.target as HTMLSelectElement).value;
    this.change({ scene: id ? LoadingSettingsData.uri(id) : null });
  }

  protected setShows(scene: GameScene, event: Event): void {
    const uri = LoadingSettingsData.uri(scene.id), without = this.loading.without.filter((u) => u !== uri);
    this.change({ without: (event.target as HTMLInputElement).checked ? without : [...without, uri] });
  }

  /** Adds the ready-made one and takes it. */
  protected async make(): Promise<void> {
    const id = this.current.id();
    if (!id || this.making()) return;
    this.making.set(true);
    try {
      const scene = await this.screens.create(id);
      if (this.current.id() !== id) return;
      await this.list(id);
      this.change({ scene });
    } catch (error) {
      console.error(error);
      this.toast.error(tr('error.loading_not_made'));
    } finally {
      this.making.set(false);
    }
  }

  private change(changes: Partial<LoadingSettings>): void {
    this.project.change({ loading: { ...this.loading, ...changes } });
  }

  private async list(id: string | null): Promise<void> {
    if (!id) return this.scenes.set([]);
    try {
      const { assets } = await firstValueFrom(this.assets.listAssets(id));
      if (this.current.id() === id) this.scenes.set(GameAssets.scenes(assets.filter(GameAssets.isScene)).sort((a, b) => a.name.localeCompare(b.name)));
    } catch (error) {
      console.error("The project's scenes could not be listed.", error);
    }
  }
}
