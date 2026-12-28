import { SettingValues } from './setting-values';

const ASSET = /^asset:\/\/([0-9a-f-]{36})$/i;

/** A project's loading screen: the scene shown while others load. Scenes are kept as `asset://<id>`, so that a copy of the project finds its own. */
export interface LoadingSettings {
  /** The scene, or null: without one, scenes appear as they load. */
  scene: string | null;
  /** The scenes that load without it. */
  without: string[];
}

/** A scene as a host knows it. */
interface NamedScene {
  id: string;
  name: string;
}

/** Reads the loading screen's settings, and tells a scene host what they mean for its scenes. */
export class LoadingSettingsData {
  static defaults(): LoadingSettings {
    return { scene: null, without: [] };
  }

  static read(data: unknown): LoadingSettings {
    const d = SettingValues.record(data);
    const uris = (Array.isArray(d['without']) ? d['without'] : []).filter((u): u is string => LoadingSettingsData.id(u) !== null);
    return { scene: LoadingSettingsData.id(d['scene']) ? (d['scene'] as string) : null, without: [...new Set(uris)] };
  }

  /** How a scene is written in the settings. */
  static uri(id: string): string {
    return `asset://${id.toLowerCase()}`;
  }

  /** The asset id in `asset://<id>`, or null. */
  static id(uri: unknown): string | null {
    return typeof uri === 'string' ? (ASSET.exec(uri)?.[1].toLowerCase() ?? null) : null;
  }

  /** The name of the loading screen among a game's scenes, or null when it has none or it is gone. */
  static screenName(settings: LoadingSettings, scenes: readonly NamedScene[]): string | null {
    const id = LoadingSettingsData.id(settings.scene);
    return scenes.find((s) => s.id.toLowerCase() === id)?.name ?? null;
  }

  /** Whether the scene called `name` loads without the loading screen. */
  static goesWithout(settings: LoadingSettings, scenes: readonly NamedScene[], name: string): boolean {
    const scene = scenes.find((s) => s.name === name);
    return !!scene && settings.without.includes(LoadingSettingsData.uri(scene.id));
  }
}
