/**
 * The files of an exported game, written by the game build and read by the
 * player (player/). Nothing here may import Angular or the editor.
 *
 *   index.html            the page
 *   player/               the player and the engine
 *   game/game.json        GameManifest
 *   game/scripts.js       the project's compiled scripts (absent without scripts)
 *   game/assets/          scenes, prefabs, images, models…, named by their content
 */
import type { QualityProfileSet } from 'omega-game-engine';
import type { ProjectSettings } from '../runtime/project-settings';
import type { SoundSettings } from '../runtime/sound-settings-reader';

export const GAME_FORMAT = 'omega-game';
export const GAME_FORMAT_VERSION = 1;
export const GAME_DIR = 'game/';
export const MANIFEST_FILE = 'game.json';
export const SCRIPTS_FILE = 'scripts.js';
export const ASSETS_DIR = 'assets/';

/** A scene of the game: its name (what `Scenes.load` takes) and its asset id. */
export interface GameScene {
  id: string;
  name: string;
}

/** game.json. File paths are relative to it. */
export interface GameManifest {
  format: typeof GAME_FORMAT;
  version: number;
  name: string;
  /** The project's version (x.y.z). */
  gameVersion: string;
  /** Different in every build: added to the URLs whose names stay the same, so browsers do not use old copies. */
  build: string;
  /** CSS colour behind the scene. */
  background: string;
  /** The scene the game starts with (an asset id). */
  startScene: string;
  scenes: GameScene[];
  /** The volumes and limits it starts with (read with SoundSettingsReader.read). Absent: the defaults. */
  sound?: SoundSettings;
  /** Its quality profiles, and those it starts with. Absent: the scenes as they are. */
  quality?: QualityProfileSet;
  /** 2D or 3D, and the sorting layers (ProjectSettingsData.read). Absent: a 3D game. */
  project?: ProjectSettings;
  /** The compiled scripts' file, or null. */
  scripts: string | null;
  /** Where each asset is, by id. */
  assets: Record<string, string>;
}

const ASSET_URI = /^asset:\/\/([0-9a-f-]{36})/i;

/** Reads the exported format. */
export class GameFormat {
  /**
   * The asset id of an `asset://<id>` URI (with or without a `#part`), or null.
   * @param uri The URI.
   */
  static assetId(uri: string): string | null {
    return ASSET_URI.exec(uri)?.[1].toLowerCase() ?? null;
  }

  /**
   * Checks what was read from game.json.
   * @param value The parsed JSON.
   * @returns The manifest.
   * @throws {Error} When it is not one this player can run.
   */
  static parseManifest(value: unknown): GameManifest {
    const m = value as GameManifest | null;
    if (m?.format !== GAME_FORMAT || !Array.isArray(m.scenes) || !m.assets) throw new Error('game.json is not an Omega game.');
    if (m.version > GAME_FORMAT_VERSION) throw new Error('The game was made for a newer player.');
    return m;
  }
}

