import { SortingLayers } from 'omega-game-engine';
import { ScenePhysics } from './scene-physics';

/** Whether a project makes a 2D or a 3D game. */
export type ProjectDimension = '2d' | '3d';

/** What a project is set up for; kept in Settings/Project.project, and in game.json for the game. */
export interface ProjectSettings {
  dimension: ProjectDimension;
  /** The 2D sorting layers, back to front (always with Default). */
  sortingLayers: string[];
  /** Pixels per world unit new sprites start with. */
  pixelsPerUnit: number;
}

/** Reading, defaults and applying of project settings (pure but for `apply`). */
export class ProjectSettingsData {
  /** Projects made before settings existed are 3D. */
  static defaults(dimension: ProjectDimension = '3d'): ProjectSettings {
    return {
      dimension,
      sortingLayers: dimension === '2d' ? ['Background', SortingLayers.DEFAULT, 'Foreground'] : [SortingLayers.DEFAULT],
      pixelsPerUnit: 100,
    };
  }

  /** Settings from saved data, anything missing or wrong replaced by the defaults. */
  static read(data: unknown): ProjectSettings {
    const d = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>;
    const dimension: ProjectDimension = d['dimension'] === '2d' ? '2d' : '3d';
    const base = ProjectSettingsData.defaults(dimension);
    const layers = Array.isArray(d['sortingLayers'])
      ? [...new Set(d['sortingLayers'].map((n) => String(n).trim()).filter(Boolean))]
      : base.sortingLayers;
    if (!layers.includes(SortingLayers.DEFAULT)) layers.unshift(SortingLayers.DEFAULT);
    const ppu = Number(d['pixelsPerUnit']);
    return { dimension, sortingLayers: layers, pixelsPerUnit: ppu > 0 && Number.isFinite(ppu) ? ppu : base.pixelsPerUnit };
  }

  /** Gives the engine what the settings decide for a running game: the sorting layers and the physics. */
  static apply(settings: ProjectSettings): void {
    SortingLayers.set(settings.sortingLayers);
    ScenePhysics.dimension = settings.dimension;
  }
}
