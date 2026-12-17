import { SynthNote, SynthPreset } from '@editor/audio/sound-mixer/synth.types';
import { SongPitch } from './song-pitch';
import { GameDemoResult } from './song';

/** "Emerald Hill Sprint". */
export class EmeraldHillSprintSong {
  /**
   * 5. "Emerald Hill Sprint" — 32-beat (~13.0s at 148 BPM) Sega Genesis / Sonic-style
   * upbeat platformer theme in C Major with syncopated lead, funky octave bass, and fast hats.
   * @param {object} kit - A collection of required synth presets.
   * @param {SynthPreset} kit.kick - The kick drum preset.
   * @param {SynthPreset} kit.snare - The snare drum preset.
   * @param {SynthPreset} kit.closedHat - The closed hi-hat preset.
   * @param {SynthPreset} kit.openHat - The open hi-hat preset.
   * @param {SynthPreset} kit.tom - The tom preset.
   * @param {SynthPreset} kit.subBass - The sub bass preset.
   * @param {SynthPreset} kit.lead8 - The 8-bit lead preset.
   * @param {SynthPreset} kit.bell - The bell preset.
   * @param {SynthPreset} kit.organ - The organ preset.
   * @param {SynthPreset} kit.pluck - The pluck preset.
   * @returns {GameDemoResult} The song data for Emerald Hill Sprint.
   */
  static build(kit: {
    kick: SynthPreset;
    snare: SynthPreset;
    closedHat: SynthPreset;
    openHat: SynthPreset;
    tom: SynthPreset;
    subBass: SynthPreset;
    lead8: SynthPreset;
    bell: SynthPreset;
    organ: SynthPreset;
    pluck: SynthPreset;
  }): GameDemoResult {
    const bpm = 148;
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
        id: `game-sh-${seqId++}`,
        presetId: src.id,
        frequency: SongPitch.hz(pitch),
        startTime: Math.round(beat * secPerBeat * 1000) / 1000,
        duration: Math.max(0.05, Math.round(len * secPerBeat * 0.9 * 1000) / 1000),
        trackIndex,
      });
    };

    /**
     * Pushes a transient hit event (like a drum hit) into the main notes array.
     * @param {number} beat - The starting beat time.
     * @param {number} duration - The duration of the hit.
     * @param {number} trackIndex - The track index.
     * @param {SynthPreset} src - The source preset.
     */
    const pushHit = (beat: number, duration: number, trackIndex: number, src: SynthPreset) => {
      notes.push({
        ...src,
        id: `game-sh-${seqId++}`,
        presetId: src.id,
        startTime: Math.round(beat * secPerBeat * 1000) / 1000,
        duration,
        trackIndex,
      });
    };

    // Track 0: Sunny syncopated Genesis-style platformer lead
    const lead: [number, number, string][] = [
      // Intro fanfare (beats 0–8)
      [0, 0.5, 'C5'], [0.5, 0.5, 'E5'], [1, 0.5, 'G5'], [1.5, 0.5, 'C6'],
      [2, 1.0, 'B5'], [3, 0.5, 'G5'], [3.5, 0.5, 'A5'],
      [4, 1.5, 'G5'], [5.5, 0.5, 'E5'], [6, 1.0, 'D5'], [7, 1.0, 'G5'],

      // Main Tropical Melody A (beats 8–16: C -> Am -> F -> G)
      [8, 0.75, 'E5'], [8.75, 0.25, 'G5'], [9, 0.5, 'A5'], [9.5, 0.5, 'G5'],
      [10, 0.5, 'E5'], [10.5, 0.5, 'C5'], [11, 1.0, 'D5'],
      [12, 0.75, 'E5'], [12.75, 0.25, 'G5'], [13, 0.5, 'A5'], [13.5, 0.5, 'B5'],
      [14, 1.0, 'C6'], [15, 1.0, 'G5'],

      // Main Tropical Melody B (beats 16–24: F -> C -> Dm -> G)
      [16, 0.75, 'A5'], [16.75, 0.25, 'G5'], [17, 0.5, 'F5'], [17.5, 0.5, 'E5'],
      [18, 0.5, 'D5'], [18.5, 0.5, 'E5'], [19, 1.0, 'C5'],
      [20, 0.5, 'F5'], [20.5, 0.5, 'G5'], [21, 0.5, 'A5'], [21.5, 0.5, 'C6'],
      [22, 1.5, 'B5'], [23.5, 0.5, 'G5'],

      // High-Speed Climax & Turnaround (beats 24–32)
      [24, 0.5, 'C6'], [24.5, 0.5, 'G5'], [25, 0.5, 'E5'], [25.5, 0.5, 'G5'],
      [26, 0.75, 'A5'], [26.75, 0.25, 'B5'], [27, 1.0, 'C6'],
      [28, 0.5, 'D6'], [28.5, 0.5, 'C6'], [29, 0.5, 'B5'], [29.5, 0.5, 'A5'],
      [30, 0.75, 'G5'], [30.75, 0.25, 'A5'], [31, 1.0, 'B5'],
    ];
    for (const [b, l, p] of lead) pushPitch(b, l, p, 0, kit.lead8);

    // Track 1: Bright Bell Chime accents + Organ Brass chords
    const chords: [number, number, string][] = [
      [0, 3.5, 'C4'], [4, 3.5, 'G3'],
      [8, 1.8, 'C4'], [10, 1.8, 'A3'], [12, 1.8, 'F3'], [14, 1.8, 'G3'],
      [16, 1.8, 'F3'], [18, 1.8, 'C4'], [20, 1.8, 'D4'], [22, 1.8, 'G3'],
      [24, 1.8, 'C4'], [26, 1.8, 'F3'], [28, 1.8, 'G3'], [30, 1.8, 'G3'],
    ];
    for (const [b, l, p] of chords) pushPitch(b, l, p, 1, kit.organ);
    for (const beat of [0, 8, 14, 24, 27]) pushPitch(beat, 0.5, 'C6', 1, kit.bell);

    // Track 2: Tropical syncopated Pluck arps + Hi-Hats
    const arpChords: [number, string[]][] = [
      [8, ['C4', 'E4', 'G4', 'C5']],
      [12, ['F4', 'A4', 'C5', 'G4']],
      [16, ['F4', 'A4', 'C5', 'E4']],
      [20, ['D4', 'F4', 'A4', 'G4']],
      [24, ['C4', 'E4', 'G4', 'A4']],
      [28, ['G4', 'B4', 'D5', 'F5']],
    ];
    for (const [barStart, chord] of arpChords) {
      for (let step = 0; step < 8; step++) {
        pushPitch(barStart + step * 0.5, 0.3, chord[step % chord.length], 2, kit.pluck);
      }
    }
    for (let beat = 0; beat < 8; beat++) {
      pushHit(beat, 0.05, 2, kit.closedHat);
      pushHit(beat + 0.5, 0.05, 2, kit.closedHat);
    }

    // Track 3: Funky Genesis slap-style octave bassline
    const bassBars: [number, string, string][] = [
      [0, 'C2', 'C3'], [4, 'G1', 'G2'],
      [8, 'C2', 'C3'], [10, 'A1', 'A2'], [12, 'F1', 'F2'], [14, 'G1', 'G2'],
      [16, 'F1', 'F2'], [18, 'C2', 'C3'], [20, 'D2', 'D3'], [22, 'G1', 'G2'],
      [24, 'C2', 'C3'], [26, 'F1', 'F2'], [28, 'G1', 'G2'], [30, 'G1', 'B2'],
    ];
    for (const [start, low, high] of bassBars) {
      const lenBeats = start < 8 ? 4 : 2;
      for (let b = 0; b < lenBeats; b++) {
        pushPitch(start + b, 0.4, low, 3, kit.subBass);
        pushPitch(start + b + 0.5, 0.35, high, 3, kit.subBass);
      }
    }

    // Track 4: Fast arcade drum groove with open hi-hat & tom turnaround fills
    for (let beat = 0; beat < 31; beat++) {
      const isSnare = beat % 2 === 1;
      pushHit(beat, isSnare ? 0.13 : 0.2, 4, isSnare ? kit.snare : kit.kick);
      if (beat % 4 === 3) pushHit(beat + 0.5, 0.2, 4, kit.openHat);
      else if (!isSnare && beat >= 8) pushHit(beat + 0.75, 0.14, 4, kit.kick);
    }
    // Energetic tom fill at beat 31 into beat 0
    pushPitch(31.0, 0.25, 'A3', 4, kit.tom);
    pushPitch(31.25, 0.25, 'G3', 4, kit.tom);
    pushPitch(31.5, 0.25, 'E3', 4, kit.tom);
    pushPitch(31.75, 0.25, 'C3', 4, kit.tom);

    return { bpm, notes };
  }
}
