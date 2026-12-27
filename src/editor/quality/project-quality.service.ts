import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { QualityOverrides, QualityProfileSet, RenderQuality } from 'omega-game-engine';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { EditorStateService } from '@editor/core/editor-state.service';
import { ToastService } from '@editor/shell/toast/toast.service';
import { scoped } from '../../i18n/i18n';
import { PreviewQuality } from './preview-quality';
import { QualityDocument } from './quality-document';
import { QualityProfileEdits } from './quality-profile-edits';

const tr = scoped('editor.quality_profiles');

/** How long after the last change the file is written. */
const SAVE_DELAY = 500;
const EMPTY: QualityProfileSet = { profiles: [], desktop: null, mobile: null };

/**
 * The open project's quality profiles: kept in a `.quality` file, used by Play
 * and by the games it exports. Changes are written a moment after they stop.
 */
@Injectable({ providedIn: 'root' })
export class ProjectQualityService {
  private readonly assets = inject(AssetService);
  private readonly state = inject(EditorStateService);
  private readonly toast = inject(ToastService);

  readonly set = signal<QualityProfileSet>(EMPTY);
  /** The file's path, or null when the project has none. */
  readonly path = signal<string | null>(null);
  /** False until the project was looked at, and when its file cannot be read: changing it would lose what it says. */
  readonly ready = signal(false);
  private readonly chosen = signal<string | null>(null);
  /** The profile being edited: the one chosen, or the first. */
  readonly selected = computed(() => this.set().profiles.find((p) => p.name === this.chosen()) ?? this.set().profiles[0] ?? null);

  private projectId: string | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private saving: Promise<void> = Promise.resolve();

  constructor() {
    effect(() => {
      const id = this.state.activeProject()?.id ?? null;
      untracked(() => {
        if (id !== this.projectId) void this.reload();
      });
    });
  }

  /** Reads the project's file again: it may have been uploaded, moved or deleted in the explorer. */
  async reload(): Promise<void> {
    await this.flush();
    const projectId = this.state.activeProject()?.id ?? null;
    if (projectId !== this.projectId) this.show(null, EMPTY);
    this.projectId = projectId;
    this.ready.set(false);
    if (!projectId) return;
    try {
      const { assets } = await firstValueFrom(this.assets.listAssets(projectId));
      const file = QualityDocument.find(assets);
      const set = file ? QualityDocument.read(await firstValueFrom(this.assets.getTextAssetContent(projectId, file.id))) : EMPTY;
      if (this.projectId !== projectId) return;
      this.show(file?.virtualPath.replace(/^\/+/, '') ?? null, set);
      this.ready.set(true);
    } catch (error) {
      console.error("The project's quality profiles could not be read.", error);
      if (this.projectId === projectId) this.show(null, EMPTY);
    }
  }

  /** Makes the project's file, with the engine's presets, when it has none. */
  async create(): Promise<void> {
    if (!this.ready() || this.path()) return;
    this.show(`${QualityDocument.FOLDER}/${QualityDocument.NAME}`, QualityDocument.defaults());
    this.chosen.set(this.set().desktop);
    this.changed();
    await this.flush();
  }

  select(name: string): void {
    this.chosen.set(name);
  }

  /** Adds a profile and selects it. */
  add(name: string, overrides: QualityOverrides): void {
    const added = QualityProfileEdits.add(this.set(), name, overrides);
    if (this.edit(added.set)) this.chosen.set(added.name);
  }

  /** Renames the selected profile. False when the name is empty or taken. */
  rename(to: string): boolean {
    const from = this.selected()?.name;
    if (!from) return false;
    if (from === to.trim()) return true;
    const set = QualityProfileEdits.rename(this.set(), from, to);
    if (!set || !this.edit(set)) return false;
    this.chosen.set(to.trim());
    return true;
  }

  /** Takes the selected profile out. */
  remove(): void {
    const name = this.selected()?.name;
    if (name) this.edit(QualityProfileEdits.remove(this.set(), name));
  }

  /** Gives the selected profile other overrides. */
  change(overrides: QualityOverrides): void {
    const name = this.selected()?.name;
    if (name) this.edit(QualityProfileEdits.change(this.set(), name, overrides));
  }

  /** Gives the selected profile an engine preset's values. Trees and particles are not in presets: kept as they were. */
  applyPreset(q: RenderQuality): void {
    const { treeDensity, particleDensity, softParticles } = this.selected()?.overrides ?? {};
    this.change({ ...PreviewQuality.preset(q), treeDensity, particleDensity, softParticles });
  }

  /** Chooses the profile the game starts with (null: the scenes as they are). */
  startWith(device: 'desktop' | 'mobile', name: string | null): void {
    this.edit({ ...this.set(), [device]: name });
  }

  /** Writes what is waiting to be written. */
  flush(): Promise<void> {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
      this.write();
    }
    return this.saving;
  }

  private edit(set: QualityProfileSet): boolean {
    if (!this.ready() || !this.path()) return false;
    this.set.set(set);
    this.changed();
    return true;
  }

  private show(path: string | null, set: QualityProfileSet): void {
    this.path.set(path);
    this.set.set(set);
  }

  private changed(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.flush(), SAVE_DELAY);
  }

  /** Saves asked for together are written in order. */
  private write(): void {
    const projectId = this.projectId, path = this.path();
    if (!projectId || !path) return;
    const text = QualityDocument.write(this.set()), cut = path.lastIndexOf('/') + 1;
    this.saving = this.saving.then(async () => {
      try {
        const file = new File([text], path.slice(cut), { type: 'application/json' });
        await firstValueFrom(this.assets.uploadAsset(projectId, file, path.slice(0, cut), 'quality'));
      } catch (error) {
        console.error(error);
        this.toast.error(tr('error.not_saved'));
      }
    });
  }
}
