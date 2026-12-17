/**
 * A project's sound: kept in `Build/sound.json`, and in game.json for the
 * player. Nothing here may import Angular or the editor.
 */
export interface SoundSettings {
  /** Volume of everything, 0 to 1. */
  master: number;
  /** Volumes of the categories, 0 to 2. */
  sfx: number;
  music: number;
  synth: number;
  /** Sounds heard at the same time, at most; the quietest go on silently. */
  maxVoices: number;
}

/** The volumes of {@link SoundSettings}, which are also the names `Sound.setVolume` takes. */
export const SOUND_VOLUMES = ['master', 'sfx', 'music', 'synth'] as const;

/** The least and the most of each setting. */
export const SOUND_LIMITS: Record<keyof SoundSettings, readonly [number, number]> = {
  master: [0, 1],
  sfx: [0, 2],
  music: [0, 2],
  synth: [0, 2],
  maxVoices: [1, 128],
};

export const DEFAULT_SOUND_SETTINGS: Readonly<SoundSettings> = { master: 1, sfx: 1, music: 1, synth: 1, maxVoices: 32 };

/** Reads a project's sound settings. */
export class SoundSettingsReader {
  /**
   * Reads the settings out of parsed JSON; what is missing or wrong falls back to the default.
   * @param value The JSON.
   */
  static read(value: unknown): SoundSettings {
    const json = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
    const settings = { ...DEFAULT_SOUND_SETTINGS };
    for (const key of Object.keys(settings) as (keyof SoundSettings)[]) {
      const given = json[key];
      if (typeof given !== 'number' || !Number.isFinite(given)) continue;
      const [min, max] = SOUND_LIMITS[key];
      settings[key] = Math.min(max, Math.max(min, key === 'maxVoices' ? Math.round(given) : given));
    }
    return settings;
  }
}

