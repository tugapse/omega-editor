import { computed, signal } from '@angular/core';
import { ProjectResponse } from '../../../../api/models/omega-api.models';
import { BuildSettings } from 'src/game-build/build-settings-file';
import { BuildAsset, GameAssets } from 'src/game-build/game-assets';
import { GameScene } from 'src/game-build/game-format';
import { GameBuildOptions } from 'src/game-build/game-build.service';

const VERSION = /^\d+\.\d+\.\d+$/;

/** A file the game always takes, or could. */
export interface BuildFile {
  id: string;
  path: string;
}

/** What the build dialog asks for, and whether it can be built. */
export class BuildForm {
  /** Every scene of the project, by name. */
  readonly scenes: GameScene[];
  /** The files that can be always included. */
  readonly files: BuildFile[];
  readonly version = signal('');
  readonly background = signal('');
  readonly excluded = signal<ReadonlySet<string>>(new Set());
  readonly included = signal<ReadonlySet<string>>(new Set());
  private readonly pickedStart = signal<string | null>(null);

  /** The scenes in the game. */
  readonly inGame = computed(() => this.scenes.filter((s) => !this.excluded().has(s.id)));
  /** The scene the game starts with: the one picked while it is in the game, else the first that is not the loading screen. */
  readonly start = computed(() => {
    const scenes = this.inGame();
    const first = scenes.find((s) => s.id.toLowerCase() !== this.loadingScene) ?? scenes[0];
    return (scenes.find((s) => s.id === this.pickedStart()) ?? first)?.id ?? null;
  });
  readonly versionValid = computed(() => VERSION.test(this.version()));
  readonly valid = computed(() => this.versionValid() && !!this.start());

  constructor(
    private readonly project: ProjectResponse,
    files: readonly BuildAsset[],
    settings: BuildSettings,
    defaultBackground: string,
    private readonly loadingScene: string | null = null,
  ) {
    this.scenes = GameAssets.scenes(files.filter(GameAssets.isScene)).sort((a, b) => a.name.localeCompare(b.name));
    this.files = files
      .filter((f) => !GameAssets.isScene(f) && !GameAssets.isEditorOnly(f))
      .map((f) => ({ id: f.id, path: GameAssets.path(f) }))
      .sort((a, b) => a.path.localeCompare(b.path));
    // Files deleted since the last build are forgotten.
    const exists = (id: string) => files.some((f) => f.id === id);
    this.excluded.set(new Set(settings.excludedScenes.filter(exists)));
    this.included.set(new Set(settings.include.filter(exists)));
    this.version.set(project.settings?.version ?? '1.0.0');
    this.background.set(settings.background ?? defaultBackground);
    this.pickedStart.set(project.settings?.startScene ?? null);
  }

  toggleScene(id: string): void {
    this.excluded.update((set) => BuildForm.toggled(set, id));
  }

  toggleFile(id: string): void {
    this.included.update((set) => BuildForm.toggled(set, id));
  }

  setStart(id: string): void {
    this.pickedStart.set(id);
  }

  options(): GameBuildOptions {
    return {
      projectId: this.project.id,
      name: this.project.name,
      gameVersion: this.version(),
      background: this.background(),
      scenes: this.inGame().map((s) => s.id),
      startScene: this.start()!,
      include: [...this.included()],
    };
  }

  settings(): BuildSettings {
    return { excludedScenes: [...this.excluded()], include: [...this.included()], background: this.background() };
  }

  private static toggled(set: ReadonlySet<string>, id: string) {
    const next = new Set(set);
    if (!next.delete(id)) next.add(id);
    return next;
  }
}
