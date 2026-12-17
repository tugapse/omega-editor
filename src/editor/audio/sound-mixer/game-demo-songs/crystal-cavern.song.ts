import { SynthNote, SynthPreset } from '@editor/audio/sound-mixer/synth.types';
import { SongPitch } from './song-pitch';
import { GameDemoResult } from './song';

/** "Crystal Cavern". */
export class CrystalCavernSong {
  /**
   * 4. "Crystal Cavern" — 32-beat (~17.1s at 112 BPM) atmospheric RPG exploration theme in E Minor
   * showcasing Bell Chime, Pad Chord, Organ Brass, Sub Bass, Coin Pickup glints & soft Tom/Hat pulse.
   * @param {object} kit - A collection of required synth presets.
   * @param {SynthPreset} kit.kick - The kick drum preset.
   * @param {SynthPreset} kit.closedHat - The closed hi-hat preset.
   * @param {SynthPreset} kit.tom - The tom preset.
   * @param {SynthPreset} kit.subBass - The sub bass preset.
   * @param {SynthPreset} kit.bell - The bell chime preset.
   * @param {SynthPreset} kit.pad - The pad preset.
   * @param {SynthPreset} kit.organ - The organ preset.
   * @param {SynthPreset} kit.coin - The coin sound preset.
   * @returns {GameDemoResult} The song data for Crystal Cavern.
   */
  static build(kit: {
    kick: SynthPreset;
    closedHat: SynthPreset;
    tom: SynthPreset;
    subBass: SynthPreset;
    bell: SynthPreset;
    pad: SynthPreset;
    organ: SynthPreset;
    coin: SynthPreset;
  }): GameDemoResult {
    const bpm = 112;
    const secPerBeat = 60 / bpm;
    const notes: SynthNote[] = [];
    let seqId = 0;

    /**
     * Pushes a pitch-based note event into the main notes array.
     * @param {number} beat - The starting beat time.
     * @param {number} len - The duration in beats.
     * @param {string} pitch - The pitch in scientific notation.
     * @param {number} trackIndex - The track index.
     * @param {SynthPreset} src - The source preset.
     */
    const pushPitch = (beat: number, len: number, pitch: string, trackIndex: number, src: SynthPreset) => {
      notes.push({
        ...src,
        id: `game-cv-${seqId++}`,
        presetId: src.id,
        frequency: SongPitch.hz(pitch),
        startTime: Math.round(beat * secPerBeat * 1000) / 1000,
        duration: Math.max(0.06, Math.round(len * secPerBeat * 0.92 * 1000) / 1000),
        trackIndex,
      });
    };

    // Track 0: Crystalline Bell Chime melody (Intro -> Exploration -> Magical Bridge)
    const bellMelody: [number, number, string][] = [
      // Intro (beats 0–8)
      [0, 1.5, 'E5'], [1.5, 0.5, 'G5'], [2, 2.0, 'B5'],
      [4, 1.5, 'A5'], [5.5, 0.5, 'G5'], [6, 2.0, 'F#5'],
      // Main Exploration (beats 8–24)
      [8, 1.0, 'E5'], [9, 0.5, 'G5'], [9.5, 0.5, 'A5'], [10, 1.5, 'B5'], [11.5, 0.5, 'D6'],
      [12, 1.5, 'C6'], [13.5, 0.5, 'B5'], [14, 2.0, 'A5'],
      [16, 1.0, 'G5'], [17, 0.5, 'A5'], [17.5, 0.5, 'B5'], [18, 1.5, 'E5'], [19.5, 0.5, 'G5'],
      [20, 1.5, 'F#5'], [21.5, 0.5, 'G5'], [22, 2.0, 'B5'],
      // Magical Bridge & Loop Turnaround (beats 24–32)
      [24, 1.0, 'C6'], [25, 1.0, 'B5'], [26, 1.0, 'A5'], [27, 1.0, 'G5'],
      [28, 1.0, 'F#5'], [29, 0.5, 'G5'], [29.5, 0.5, 'A5'], [30, 1.0, 'B5'], [31, 1.0, 'D#5'],
    ];
    for (const [b, l, p] of bellMelody) pushPitch(b, l, p, 0, kit.bell);

    // Track 1: Lush Pad Chord harmonic bed
    const pads: [number, number, string][] = [
      [0, 3.8, 'E4'], [4, 3.8, 'D4'],
      [8, 3.8, 'E4'], [12, 3.8, 'C4'],
      [16, 3.8, 'G4'], [20, 3.8, 'B3'],
      [24, 3.8, 'C4'], [28, 3.8, 'B3'],
    ];
    for (const [b, l, p] of pads) pushPitch(b, l, p, 1, kit.pad);

    // Track 2: Coin Pickup crystal sparkles + warm Organ counter-notes
    const sparkles: [number, number, string][] = [
      [3.5, 0.25, 'E6'], [7.5, 0.25, 'B5'],
      [11.5, 0.25, 'G6'], [15.5, 0.25, 'E6'],
      [19.5, 0.25, 'D6'], [23.5, 0.25, 'B5'],
      [27.5, 0.25, 'E6'], [30.5, 0.25, 'F#6'], [31.5, 0.25, 'B5'],
    ];
    for (const [b, l, p] of sparkles) pushPitch(b, l, p, 2, kit.coin);
    pushPitch(8, 2.0, 'G3', 2, kit.organ);
    pushPitch(12, 2.0, 'E3', 2, kit.organ);
    pushPitch(16, 2.0, 'B3', 2, kit.organ);
    pushPitch(20, 2.0, 'F#3', 2, kit.organ);

    // Track 3: Deep clean Sub Bass foundation
    const bassLine: [number, number, string][] = [
      [0, 3.8, 'E2'], [4, 3.8, 'D2'],
      [8, 2.0, 'E2'], [10, 1.8, 'G2'], [12, 2.0, 'C2'], [14, 1.8, 'D2'],
      [16, 2.0, 'G2'], [18, 1.8, 'E2'], [20, 2.0, 'B1'], [22, 1.8, 'D2'],
      [24, 2.0, 'C2'], [26, 1.8, 'A1'], [28, 2.0, 'B1'], [30, 1.8, 'B1'],
    ];
    for (const [b, l, p] of bassLine) pushPitch(b, l, p, 3, kit.subBass);

    // Track 4: Gentle RPG cave pulse (soft Kick, Tom heartbeat & Closed Hi-Hat)
    for (let beat = 8; beat < 32; beat++) {
      if (beat % 4 === 0) {
        notes.push({
          ...kit.kick,
          id: `game-cv-${seqId++}`,
          presetId: kit.kick.id,
          startTime: Math.round(beat * secPerBeat * 1000) / 1000,
          duration: 0.25,
          trackIndex: 4,
        });
      } else if (beat % 4 === 2) {
        pushPitch(beat, 0.4, 'E3', 4, kit.tom);
      } else {
        notes.push({
          ...kit.closedHat,
          id: `game-cv-${seqId++}`,
          presetId: kit.closedHat.id,
          startTime: Math.round(beat * secPerBeat * 1000) / 1000,
          duration: 0.05,
          trackIndex: 4,
        });
      }
    }

    return { bpm, notes };
  }
}
