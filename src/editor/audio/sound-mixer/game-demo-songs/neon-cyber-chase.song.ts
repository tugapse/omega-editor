import { SynthNote, SynthPreset } from '@editor/audio/sound-mixer/synth.types';
import { SongPitch } from './song-pitch';
import { GameDemoResult } from './song';

/** "Neon Cyber Chase". */
export class NeonCyberChaseSong {
  /**
   * 3. "Neon Cyber Chase" — 32-beat (~14.5s at 132 BPM) action chase theme in A Minor
   * showcasing 8-Bit Lead, Organ Brass, Sub Bass, Closed/Open Hi-Hats, Tom fills & Impact Boom.
   * @param {object} kit - A collection of required synth presets.
   * @param {SynthPreset} kit.kick - The kick drum preset.
   * @param {SynthPreset} kit.snare - The snare drum preset.
   * @param {SynthPreset} kit.closedHat - The closed hi-hat preset.
   * @param {SynthPreset} kit.openHat - The open hi-hat preset.
   * @param {SynthPreset} kit.tom - The tom preset.
   * @param {SynthPreset} kit.subBass - The sub bass preset.
   * @param {SynthPreset} kit.lead8 - The 8-bit lead preset.
   * @param {SynthPreset} kit.organ - The organ preset.
   * @param {SynthPreset} kit.boom - The impact preset.
   * @returns {GameDemoResult} The song data for Neon Cyber Chase.
   */
  static build(kit: {
    kick: SynthPreset;
    snare: SynthPreset;
    closedHat: SynthPreset;
    openHat: SynthPreset;
    tom: SynthPreset;
    subBass: SynthPreset;
    lead8: SynthPreset;
    organ: SynthPreset;
    boom: SynthPreset;
  }): GameDemoResult {
    const bpm = 132;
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
        id: `game-cc-${seqId++}`,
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
        id: `game-cc-${seqId++}`,
        presetId: src.id,
        startTime: Math.round(beat * secPerBeat * 1000) / 1000,
        duration,
        trackIndex,
      });
    };

    // Track 0: 8-Bit Lead (Intro motif 0–8 -> Driving Chase 8–24 -> Climax Turnaround 24–32)
    const leadHits: [number, number, string][] = [
      // Intro
      [0, 1.5, 'A4'], [1.5, 0.5, 'C5'], [2, 1.5, 'E5'], [3.5, 0.5, 'D5'],
      [4, 1.5, 'C5'], [5.5, 0.5, 'B4'], [6, 1.0, 'A4'], [7, 1.0, 'G4'],
      // Main Chase A (Am -> F -> C -> G)
      [8, 0.5, 'A5'], [8.5, 0.5, 'E5'], [9, 0.5, 'C5'], [9.5, 0.5, 'E5'],
      [10, 0.75, 'A5'], [10.75, 0.25, 'G5'], [11, 1.0, 'E5'],
      [12, 0.5, 'F5'], [12.5, 0.5, 'C5'], [13, 0.5, 'A4'], [13.5, 0.5, 'C5'],
      [14, 1.0, 'G5'], [15, 1.0, 'E5'],
      // Main Chase B (Dm -> Am -> E7)
      [16, 0.5, 'D5'], [16.5, 0.5, 'F5'], [17, 0.5, 'A5'], [17.5, 0.5, 'F5'],
      [18, 0.5, 'E5'], [18.5, 0.5, 'C5'], [19, 1.0, 'A4'],
      [20, 0.5, 'B4'], [20.5, 0.5, 'D5'], [21, 0.5, 'E5'], [21.5, 0.5, 'G#5'],
      [22, 1.0, 'A5'], [23, 1.0, 'E5'],
      // Climax & Turnaround resolving to A4 at beat 0
      [24, 0.5, 'C6'], [24.5, 0.5, 'B5'], [25, 0.5, 'A5'], [25.5, 0.5, 'G5'],
      [26, 1.0, 'A5'], [27, 1.0, 'E5'],
      [28, 0.5, 'F5'], [28.5, 0.5, 'E5'], [29, 0.5, 'D5'], [29.5, 0.5, 'C5'],
      [30, 0.75, 'B4'], [30.75, 0.25, 'E5'], [31, 1.0, 'G#5'],
    ];
    for (const [b, l, p] of leadHits) pushPitch(b, l, p, 0, kit.lead8);

    // Track 1: Organ Brass stabs & sustained chords
    const brassChords: [number, number, string][] = [
      [0, 3.8, 'A3'], [4, 3.8, 'G3'],
      [8, 3.8, 'A3'], [12, 1.8, 'F3'], [14, 1.8, 'G3'],
      [16, 1.8, 'D3'], [18, 1.8, 'A3'], [20, 3.8, 'E3'],
      [24, 1.8, 'F3'], [26, 1.8, 'G3'], [28, 1.8, 'F3'], [30, 1.8, 'E3'],
    ];
    for (const [b, l, p] of brassChords) pushPitch(b, l, p, 1, kit.organ);

    // Track 2: Hi-hat & Tom groove (Closed Hi-Hat 8ths, Open Hi-Hat off-beats, Tom fills at bar ends)
    for (let beat = 0; beat < 32; beat++) {
      pushHit(beat, 0.05, 2, kit.closedHat);
      if (beat >= 8 && beat % 4 === 3) {
        pushHit(beat + 0.5, 0.22, 2, kit.openHat);
      } else if (beat !== 7 && beat !== 31) {
        pushHit(beat + 0.5, 0.05, 2, kit.closedHat);
      }
    }
    // Tom fills transitioning Intro -> Main (beat 7) and Climax -> Loop (beat 31)
    pushPitch(7.25, 0.25, 'G3', 2, kit.tom);
    pushPitch(7.5, 0.25, 'E3', 2, kit.tom);
    pushPitch(7.75, 0.25, 'C3', 2, kit.tom);
    pushPitch(31.25, 0.25, 'A3', 2, kit.tom);
    pushPitch(31.5, 0.25, 'E3', 2, kit.tom);
    pushPitch(31.75, 0.25, 'C3', 2, kit.tom);

    // Track 3: Driving 8th-note Sub Bass
    const bassBars: [number, string][] = [
      [0, 'A1'], [4, 'G1'], [8, 'A1'], [12, 'F1'],
      [16, 'D2'], [20, 'E1'], [24, 'F1'], [28, 'E1'],
    ];
    for (const [barStart, root] of bassBars) {
      for (let step = 0; step < 8; step++) {
        pushPitch(barStart + step * 0.5, 0.42, root, 3, kit.subBass);
      }
    }

    // Track 4: Kick, Snare & Impact Boom on section drops (beat 8 & beat 24)
    pushHit(0, 0.5, 4, kit.boom);
    pushHit(8, 0.55, 4, kit.boom);
    pushHit(24, 0.55, 4, kit.boom);
    for (let beat = 0; beat < 32; beat++) {
      if (beat % 2 === 0) pushHit(beat, 0.24, 4, kit.kick);
      else if (beat >= 4) pushHit(beat, 0.14, 4, kit.snare);
    }

    return { bpm, notes };
  }
}
