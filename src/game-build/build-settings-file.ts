import { GameFormat } from './game-format';

/** Where a project keeps the choices of its last build. */
export const BUILD_SETTINGS_DIR = 'Build/';
export const BUILD_SETTINGS_FILE = 'settings.json';

/**
 * The choices of the build dialog that are not settings of the project itself
 * (those are its version and its start scene).
 */
export interface BuildSettings {
  /** Scenes left out, by asset id. Kept this way round so a new scene is in. */
  excludedScenes: string[];
  /** Files always in the game, by asset id, whether or not something refers to them. */
  include: string[];
  /** `#rrggbb` behind the scene; null: the editor's viewport colour. */
  background: string | null;
}

export const DEFAULT_BUILD_SETTINGS: BuildSettings = { excludedScenes: [], include: [], background: null };

/** Reads and writes a project's build settings. */
export class BuildSettingsFile {
  /**
   * Reads Build/settings.json; anything unexpected in it falls back to the default.
   * @param text The file's text.
   */
  static read(text: string): BuildSettings {
    let json: Record<string, unknown>;
    try {
      json = JSON.parse(text) ?? {};
    } catch {
      return DEFAULT_BUILD_SETTINGS;
    }
    const background = json['background'];
    return {
      excludedScenes: BuildSettingsFile.ids(json['excludedScenes']),
      include: BuildSettingsFile.ids(json['include']),
      background: typeof background === 'string' && /^#[0-9a-f]{6}$/i.test(background) ? background : null,
    };
  }

  /**
   * The text of Build/settings.json. Assets are written as `asset://<id>`, which the
   * API rewrites when it duplicates or imports a project.
   * @param settings The choices.
   */
  static write(settings: BuildSettings): string {
    const uris = (ids: string[]) => ids.map((id) => `asset://${id}`);
    return JSON.stringify(
      { excludedScenes: uris(settings.excludedScenes), include: uris(settings.include), background: settings.background },
      null,
      2,
    );
  }

  private static ids(value: unknown) {
    return (Array.isArray(value) ? value : []).map((uri) => (typeof uri === 'string' ? GameFormat.assetId(uri) : null)).filter((id) => id !== null);
  }
}

