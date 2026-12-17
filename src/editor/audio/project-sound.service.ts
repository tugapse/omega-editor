import { effect, inject, Injectable, signal, untracked } from '@angular/core';
import { AudioFilter, JsonSerializedData, Sound, AudioFilters } from 'omega-game-engine';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { PROJECT_SOUND_DIR, PROJECT_SOUND_FILE, PROJECT_SOUND_PATH } from 'src/game-build/project-sound-file';
import { DEFAULT_SOUND_SETTINGS, SoundSettings, SoundSettingsReader } from 'src/runtime/sound-settings-reader';
import { scoped } from '../../i18n/i18n';
import { EditorStateService } from '@editor/core/editor-state.service';
import { ToastService } from '@editor/shell/toast/toastr.service';
import { GameAssets } from 'src/game-build/game-assets';
import { GameSound } from 'src/runtime/game-sound';

const tr = scoped('editor.project_sound');

/** Filters kept under a name, to use again. */
export interface FilterPreset {
  name: string;
  filters: JsonSerializedData[];
}

/**
 * The open project's sound: its volumes, how many sounds are heard at once,
 * and its own filter presets. Kept in the project (`Build/sound.json`), used by
 * Play and by the games it exports.
 */
@Injectable({ providedIn: 'root' })
export class ProjectSoundService {
  private readonly assets = inject(AssetService);
  private readonly state = inject(EditorStateService);
  private readonly toast = inject(ToastService);

  readonly settings = signal<SoundSettings>({ ...DEFAULT_SOUND_SETTINGS });
  readonly presets = signal<FilterPreset[]>([]);
  /** False while the file is being read, or when it could not be: changing it would lose what it says. */
  readonly ready = signal(false);

  private projectId: string | null = null;
  private reading = false;
  private loading: Promise<void> = Promise.resolve();
  private saving: Promise<void> = Promise.resolve();

  constructor() {
    effect(() => {
      const id = this.state.activeProject()?.id ?? null;
      untracked(() => void this.open(id));
    });
  }

  /** Resolves once the open project's sound is known. */
  async whenReady(): Promise<void> {
    await this.open(this.state.activeProject()?.id ?? null);
  }

  /** Changes a setting, heard at once when the game is playing. `save` keeps it. */
  set(key: keyof SoundSettings, value: number): void {
    if (!this.ready()) return;
    const settings = SoundSettingsReader.read({ ...this.settings(), [key]: value });
    this.settings.set(settings);
    if (!Sound.scene) return;
    if (key === 'maxVoices') Sound.scene.maxVoices = settings.maxVoices;
    else Sound.setVolume(key, settings[key]);
  }

  /** Puts the volumes and the limit back as they come. */
  reset(): Promise<void> {
    if (!this.ready()) return Promise.resolve();
    this.settings.set({ ...DEFAULT_SOUND_SETTINGS });
    GameSound.apply(this.settings());
    if (Sound.scene) Sound.scene.maxVoices = this.settings().maxVoices;
    return this.save();
  }

  /** Keeps filters under a name, in place of the preset that has it. */
  savePreset(name: string, filters: readonly AudioFilter[]): Promise<void> {
    if (!this.ready()) return Promise.resolve();
    const preset = { name, filters: filters.map(ProjectSoundService.withoutId) };
    this.presets.update((all) => (all.some((p) => p.name === name) ? all.map((p) => (p.name === name ? preset : p)) : [...all, preset]));
    return this.save();
  }

  removePreset(name: string): Promise<void> {
    if (!this.ready()) return Promise.resolve();
    this.presets.update((all) => all.filter((p) => p.name !== name));
    return this.save();
  }

  /** New filters as a preset has them. */
  filtersOf(name: string): AudioFilter[] {
    return AudioFilters.listFromJson(structuredClone(this.presets().find((p) => p.name === name)?.filters ?? []));
  }

  /** Writes the file; saves asked for together are written in order. */
  save(): Promise<void> {
    const projectId = this.projectId;
    if (!projectId || !this.ready()) return Promise.resolve();
    const text = JSON.stringify({ ...this.settings(), presets: this.presets() }, null, 2);
    this.saving = this.saving.then(async () => {
      try {
        const file = new File([text], PROJECT_SOUND_FILE, { type: 'application/json' });
        await firstValueFrom(this.assets.uploadAsset(projectId, file, PROJECT_SOUND_DIR, 'text'));
      } catch (error) {
        console.error(error);
        this.toast.show(tr('error.not_saved'), 'error');
      }
    });
    return this.saving;
  }

  /** Reads a project's file, once; again after it failed. */
  private open(projectId: string | null): Promise<void> {
    if (projectId === this.projectId && (this.ready() || this.reading)) return this.loading;
    this.projectId = projectId;
    this.ready.set(false);
    this.settings.set({ ...DEFAULT_SOUND_SETTINGS });
    this.presets.set([]);
    return (this.loading = projectId ? this.read(projectId) : Promise.resolve());
  }

  private async read(projectId: string): Promise<void> {
    this.reading = true;
    try {
      const { assets } = await firstValueFrom(this.assets.listAssets(projectId));
      const file = assets.find((a) => GameAssets.path(a) === PROJECT_SOUND_PATH);
      const json = file ? ProjectSoundService.parse(await firstValueFrom(this.assets.getTextAssetContent(projectId, file.id))) : {};
      if (this.projectId !== projectId) return;
      this.settings.set(SoundSettingsReader.read(json));
      this.presets.set(ProjectSoundService.readPresets(json['presets']));
      this.ready.set(true);
    } catch (error) {
      console.error("The project's sound settings could not be read.", error);
    } finally {
      if (this.projectId === projectId) this.reading = false;
    }
  }

  /** Reads the presets out of parsed JSON, without what is not one. */
  static readPresets(value: unknown): FilterPreset[] {
    return (Array.isArray(value) ? value : []).filter((p) => typeof p?.name === 'string' && p.name && Array.isArray(p.filters));
  }

  /** A filter's fields. Without its id: each use of a preset makes other filters. */
  private static withoutId(filter: AudioFilter): JsonSerializedData {
    const fields = { ...filter.toJsonObject() } as Record<string, unknown>;
    delete fields['uuid'];
    delete fields['_uuid'];
    return fields as JsonSerializedData;
  }

  private static parse(text: string): Record<string, unknown> {
    try {
      return JSON.parse(text) ?? {};
    } catch {
      return {};
    }
  }
}

