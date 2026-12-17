import { SynthNote, SynthPreset } from '@editor/audio/sound-mixer/synth.types';
import { scoped } from '../../../i18n/i18n';
import { SongPitch } from './game-demo-songs/song-pitch';
import { GameDemoResult } from './game-demo-songs/song';
import { KingdomQuestSong } from './game-demo-songs/kingdom-quest.song';
import { DarkCastleBossSong } from './game-demo-songs/dark-castle-boss.song';
import { NeonCyberChaseSong } from './game-demo-songs/neon-cyber-chase.song';
import { CrystalCavernSong } from './game-demo-songs/crystal-cavern.song';
import { EmeraldHillSprintSong } from './game-demo-songs/emerald-hill-sprint.song';
import { CrystalPreludeSong } from './game-demo-songs/crystal-prelude.song';

const tr = scoped('editor.sound_mixer.game_demo_songs');

/**
 * List of available game demo song identifiers.
 */
export const GAME_DEMO_IDS = [
  'chiptune_quest',
  'boss_castle',
  'cyber_chase',
  'crystal_cavern',
  'green_hill_sprint',
  'crystal_prelude',
] as const;
export type GameDemoId = (typeof GAME_DEMO_IDS)[number];

/** The demo songs of the sound mixer. */
export class GameDemoSongs {
  /**
   * Checks if a given string ID corresponds to one of the defined game demo songs.
   * @param {string} id - The ID to check.
   * @returns {id is GameDemoId} True if the ID is recognized.
   */
  static has(id: string): id is GameDemoId {
    return (GAME_DEMO_IDS as readonly string[]).includes(id);
  }

  /**
   * Generates melodic, multi-track game-inspired mini songs with true musical pitches based on the provided ID and synth presets.
   * @param {GameDemoId} id - The identifier for the specific song to build.
   * @param {SynthPreset[]} presets - An array of available synthesizer presets.
   * @returns {GameDemoResult} The structured result containing BPM and all generated notes.
   */
  static build(id: GameDemoId, presets: SynthPreset[]): GameDemoResult {
    const byName = (needle: string) => presets.find((p) => p.name.toLowerCase().includes(needle)) ?? presets[0];
    const kick = byName('kick');
    const snare = byName('snare');
    const closedHat = byName('closed hi-hat');
    const openHat = byName('open hi-hat');
    const tom = byName('tom');
    const subBass = byName('sub bass');
    const bass = byName('acid bass');
    const lead8 = byName('8-bit lead');
    const pluck = byName('pluck');
    const bell = byName('bell');
    const organ = byName('organ');
    const pad = byName('pad');
    const coin = byName('coin');
    const boom = byName('impact');

    switch (id) {
      case 'chiptune_quest':
        return KingdomQuestSong.build(kick, snare, pluck, bass, pad);
      case 'boss_castle':
        return DarkCastleBossSong.build(kick, snare, pluck, bass, pad);
      case 'cyber_chase':
        return NeonCyberChaseSong.build({ kick, snare, closedHat, openHat, tom, subBass, lead8, organ, boom });
      case 'crystal_cavern':
        return CrystalCavernSong.build({ kick, closedHat, tom, subBass, bell, pad, organ, coin });
      case 'green_hill_sprint':
        return EmeraldHillSprintSong.build({ kick, snare, closedHat, openHat, tom, subBass, lead8, bell, organ, pluck });
      case 'crystal_prelude':
        return CrystalPreludeSong.build({ kick, snare, closedHat, tom, subBass, lead8, bell, pluck, organ, pad });
    }
  }

  /**
   * Replaces the flat single-pitch track frequencies on legacy demo songs with
   * bar-aware musical chord progressions and lead/arp variations.
   * @param {string} type - The genre type string (e.g., 'techno', 'synthwave').
   * @param {SynthNote[]} notes - The original array of SynthNotes.
   * @returns {SynthNote[]} A new array of SynthNotes with musically tuned frequencies.
   */
  static tune(type: string, notes: SynthNote[]): SynthNote[] {
    const progression = GENRE_PROGRESSIONS[type] ?? GENRE_PROGRESSIONS['techno'];
    const leadScale = ['A4', 'C5', 'D5', 'E5', 'G5', 'A5'];

    return notes.map((note, idx) => {
      if (note.waveform === 'noise') return note;
      // Keep deep sub-kick hits at punchy low frequency
      if (note.name === 'Deep Kick') return { ...note, frequency: 52 };

      const bar = Math.floor(note.startTime / 2.0) % progression.length;
      const chord = progression[bar];
      const pitch =
        note.trackIndex === 0 || note.trackIndex === 1
          ? (idx % 3 === 0 ? chord[note.trackIndex] : leadScale[(bar + idx) % leadScale.length])
          : chord[Math.min(note.trackIndex, chord.length - 1)];

      return {
        ...note,
        frequency: SongPitch.hz(pitch),
      };
    });
  }
}

/** Musical chord/scale palettes per legacy demo genre (4 bars × 5 tracks: lead, counter, arp, bass, sub). */
const GENRE_PROGRESSIONS: Record<string, string[][]> = {
  // Am - F - C - G
  techno: [
    ['A5', 'C5', 'E4', 'A2', 'A1'],
    ['F5', 'A4', 'C4', 'F2', 'F1'],
    ['G5', 'C5', 'E4', 'C2', 'C2'],
    ['E5', 'B4', 'D4', 'G2', 'G1'],
  ],
  // Am - F - Dm - E (cyberpunk synthwave)
  synthwave: [
    ['E5', 'A4', 'C4', 'A2', 'A1'],
    ['F5', 'C5', 'A3', 'F2', 'F1'],
    ['D5', 'A4', 'F3', 'D2', 'D2'],
    ['E5', 'B4', 'G#3', 'E2', 'E1'],
  ],
  // Cmaj7 - Am7 - Fmaj7 - G6 (ambient chill)
  ambient: [
    ['B4', 'E4', 'G3', 'C3', 'C2'],
    ['G4', 'C4', 'E3', 'A2', 'A1'],
    ['E4', 'A3', 'C4', 'F2', 'F1'],
    ['D4', 'G3', 'B3', 'G2', 'G1'],
  ],
  // Dm7 - Am7 - Bbmaj7 - C7 (deep house)
  house: [
    ['F5', 'A4', 'C4', 'D2', 'D2'],
    ['E5', 'G4', 'C4', 'A2', 'A1'],
    ['D5', 'F4', 'A3', 'Bb1', 'Bb1'],
    ['E5', 'G4', 'Bb3', 'C2', 'C2'],
  ],
  // Em - C - G - D (epic trance)
  trance: [
    ['G5', 'B4', 'E4', 'E2', 'E1'],
    ['E5', 'G4', 'C4', 'C2', 'C2'],
    ['D5', 'B4', 'G3', 'G2', 'G1'],
    ['F#5', 'A4', 'D4', 'D2', 'D2'],
  ],
  // Fm - Db - Ab - Eb (liquid DnB)
  dnb: [
    ['Ab5', 'C5', 'F4', 'F2', 'F1'],
    ['F5', 'Ab4', 'Db4', 'Db2', 'Db2'],
    ['Eb5', 'C5', 'Ab3', 'Ab1', 'Ab1'],
    ['G5', 'Bb4', 'Eb4', 'Eb2', 'Eb2'],
  ],
  // Dm9 - G13 - Cmaj9 - A7 (lofi hip-hop)
  lofi: [
    ['E5', 'F4', 'C4', 'D2', 'D2'],
    ['E5', 'F4', 'B3', 'G2', 'G1'],
    ['D5', 'E4', 'B3', 'C2', 'C2'],
    ['C#5', 'G4', 'E3', 'A2', 'A1'],
  ],
  // C - G - Am - F (retro synthpop)
  synthpop: [
    ['G5', 'E5', 'C4', 'C3', 'C2'],
    ['D5', 'B4', 'G3', 'G2', 'G1'],
    ['E5', 'C5', 'A3', 'A2', 'A1'],
    ['C5', 'A4', 'F3', 'F2', 'F1'],
  ],
};

