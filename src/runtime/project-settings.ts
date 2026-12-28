import { InputMapConfig, SortingLayers } from 'omega-game-engine';
import { GameInput } from './game-input';
import { InputSettingsData } from './input-settings';
import { LoadingSettings, LoadingSettingsData } from './loading-settings';
import { Camera2DSettings, NewSceneSettings, Scene3DSettings } from './new-scene-settings';
import { PhysicsSettings, PhysicsSettingsData } from './physics-settings';
import { ScenePhysics } from './scene-physics';
import { SettingValues } from './setting-values';

/** Whether a project makes a 2D or a 3D game. */
export type ProjectDimension = '2d' | '3d';

/** What a project is set up for; kept in Settings/Project.project, and in game.json for the game. */
export interface ProjectSettings {
  dimension: ProjectDimension;
  /** The 2D sorting layers, back to front (always with Default). */
  sortingLayers: string[];
  /** Pixels per world unit new sprites start with. */
  pixelsPerUnit: number;
  /** New sprites, tilemaps and sprite shapes have sharp pixels. */
  pixelArt: boolean;
  camera2D: Camera2DSettings;
  scene3D: Scene3DSettings;
  physics: PhysicsSettings;
  /** The game's actions and what does them. */
  input: InputMapConfig;
  /** The loading screen. */
  loading: LoadingSettings;
}

/** Reading, defaults and applying of project settings (pure but for `apply`). */
export class ProjectSettingsData {
  /** Projects made before settings existed are 3D. */
  static defaults(dimension: ProjectDimension = '3d'): ProjectSettings {
    return {
      dimension,
      sortingLayers: dimension === '2d' ? ['Background', SortingLayers.DEFAULT, 'Foreground'] : [SortingLayers.DEFAULT],
      pixelsPerUnit: 100,
      pixelArt: false,
      camera2D: NewSceneSettings.camera2D(),
      scene3D: NewSceneSettings.scene3D(),
      physics: PhysicsSettingsData.defaults(),
      input: InputSettingsData.defaults(),
      loading: LoadingSettingsData.defaults(),
    };
  }

  /** Settings from saved data, anything missing or wrong replaced by the defaults. */
  /**
   * The settings a new project gets for the kind of game picked: a template's
   * own settings with that kind, or the defaults when it brought none. Null
   * when the template's already are of that kind (nothing to write).
   */
  static forNewProject(existing: ProjectSettings | null, dimension: ProjectDimension): ProjectSettings | null {
    if (!existing) return ProjectSettingsData.defaults(dimension);
    return existing.dimension === dimension ? null : { ...existing, dimension };
  }

  static read(data: unknown): ProjectSettings {
    const d = SettingValues.record(data);
    const dimension: ProjectDimension = d['dimension'] === '2d' ? '2d' : '3d';
    const base = ProjectSettingsData.defaults(dimension);
    const layers = Array.isArray(d['sortingLayers'])
      ? [...new Set(d['sortingLayers'].map((n) => String(n).trim()).filter(Boolean))]
      : base.sortingLayers;
    if (!layers.includes(SortingLayers.DEFAULT)) layers.unshift(SortingLayers.DEFAULT);
    const ppu = Number(d['pixelsPerUnit']);
    return {
      dimension,
      sortingLayers: layers,
      pixelsPerUnit: ppu > 0 && Number.isFinite(ppu) ? ppu : base.pixelsPerUnit,
      pixelArt: SettingValues.flag(d['pixelArt'], base.pixelArt),
      camera2D: NewSceneSettings.readCamera2D(d['camera2D']),
      scene3D: NewSceneSettings.readScene3D(d['scene3D']),
      physics: PhysicsSettingsData.read(d['physics']),
      input: InputSettingsData.read(d['input']),
      loading: LoadingSettingsData.read(d['loading']),
    };
  }

  /** Gives the engine what the settings decide for a running game: the sorting layers, the physics and the input. */
  static apply(settings: ProjectSettings): void {
    SortingLayers.set(settings.sortingLayers);
    ScenePhysics.dimension = settings.dimension;
    ScenePhysics.options = PhysicsSettingsData.worldOptions(settings.physics);
    GameInput.apply(settings.input);
  }
}
