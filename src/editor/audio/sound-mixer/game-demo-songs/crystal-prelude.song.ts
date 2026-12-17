import { SynthNote, SynthPreset } from '@editor/audio/sound-mixer/synth.types';
import { SongPitch } from './song-pitch';
import { GameDemoResult } from './song';

/** "Crystal Prelude". */
export class CrystalPreludeSong {
  /**
   * 6. "Crystal Prelude & Hero" — 40-beat (~19.3s at 124 BPM) Final Fantasy-inspired
   * full 4-chord cascading harp prelude (0–16: Cadd9 -> Am9 -> Fadd9 -> Gadd9) ->
   * sweeping JRPG overworld theme (16–32) -> triumphant victory fanfare turnaround (32–40).
   * @param {object} kit - A collection of required synth presets.
   * @param {SynthPreset} kit.kick - The kick drum preset.
   * @param {SynthPreset} kit.snare - The snare drum preset.
   * @param {SynthPreset} kit.closedHat - The closed hi-hat preset.
   * @param {SynthPreset} kit.tom - The tom preset.
   * @param {SynthPreset} kit.subBass - The sub bass preset.
   * @param {SynthPreset} kit.lead8 - The 8-bit lead preset.
   * @param {SynthPreset} kit.bell - The bell preset.
   * @param {SynthPreset} kit.pluck - The pluck preset.
   * @param {SynthPreset} kit.organ - The organ preset.
   * @param {SynthPreset} kit.pad - The pad preset.
   * @returns {GameDemoResult} The song data for Crystal Prelude.
   */
  static build(kit: {
    kick: SynthPreset;
    snare: SynthPreset;
    closedHat: SynthPreset;
    tom: SynthPreset;
    subBass: SynthPreset;
    lead8: SynthPreset;
    bell: SynthPreset;
    pluck: SynthPreset;
    organ: SynthPreset;
    pad: SynthPreset;
  }): GameDemoResult {
    const bpm = 124;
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
        id: `game-ff-${seqId++}`,
        presetId: src.id,
        frequency: SongPitch.hz(pitch),
        startTime: Math.round(beat * secPerBeat * 1000) / 1000,
        duration: Math.max(0.06, Math.round(len * secPerBeat * 0.92 * 1000) / 1000),
        trackIndex,
      });
    };

    // Track 0: Full 4-bar cascading Prelude harp arpeggio (beats 0–16)
    const preludeBars: [number, string[]][] = [
      [0, ['C4', 'D4', 'E4', 'G4', 'C5', 'D5', 'E5', 'G5', 'C6', 'G5', 'E5', 'D5', 'C5', 'G4', 'E4', 'D4']],
      [4, ['A3', 'B3', 'C4', 'E4', 'A4', 'B4', 'C5', 'E5', 'A5', 'E5', 'C5', 'B4', 'A4', 'E4', 'C4', 'B3']],
      [8, ['F3', 'G3', 'A3', 'C4', 'F4', 'G4', 'A4', 'C5', 'F5', 'C5', 'A4', 'G4', 'F4', 'C4', 'A3', 'G3']],
      [12, ['G3', 'A3', 'B3', 'D4', 'G4', 'A4', 'B4', 'D5', 'G5', 'D5', 'B4', 'A4', 'G4', 'D4', 'B3', 'A3']],
    ];
    for (const [barStart, arp] of preludeBars) {
      for (let i = 0; i < arp.length; i++) {
        pushPitch(barStart + i * 0.25, 0.38, arp[i], 0, kit.bell);
      }
    }

    // Main Heroic Overworld Theme (beats 16–32) & Victory Fanfare Turnaround (beats 32–40)
    const heroMelody: [number, number, string][] = [
      // Overworld A (C -> G -> Am -> Em)
      [16, 1.5, 'G5'], [17.5, 0.5, 'A5'], [18, 1.0, 'G5'], [19, 1.0, 'E5'],
      [20, 1.5, 'D5'], [21.5, 0.5, 'E5'], [22, 2.0, 'C5'],
      // Overworld B (F -> C -> Dm -> G7)
      [24, 1.5, 'A5'], [25.5, 0.5, 'B5'], [26, 1.0, 'C6'], [27, 1.0, 'G5'],
      [28, 1.0, 'F5'], [29, 0.5, 'E5'], [29.5, 0.5, 'D5'], [30, 2.0, 'G5'],
      // Victory Fanfare Cadence (beats 32–40: F -> Ab -> Bb -> C!)
      [32, 0.33, 'C6'], [32.33, 0.33, 'C6'], [32.66, 0.34, 'C6'], [33, 1.0, 'C6'],
      [34, 1.0, 'Ab5'], [35, 1.0, 'Bb5'],
      [36, 0.75, 'C6'], [36.75, 0.25, 'Bb5'], [37, 1.5, 'C6'],
      [38.5, 0.5, 'G5'], [39, 0.5, 'E5'], [39.5, 0.5, 'D5'],
    ];
    for (const [b, l, p] of heroMelody) pushPitch(b, l, p, 0, kit.lead8);

    // Track 1: Lush Pad Chord during Prelude -> Organ Brass swell in Overworld & Fanfare
    const padChords: [number, number, string][] = [
      [0, 3.8, 'C4'], [4, 3.8, 'A3'], [8, 3.8, 'F3'], [12, 3.8, 'G3'],
      [16, 3.8, 'C4'], [20, 3.8, 'A3'],
      [24, 3.8, 'F3'], [28, 3.8, 'G3'],
      [32, 1.9, 'F3'], [34, 1.0, 'Ab3'], [35, 1.0, 'Bb3'], [36, 3.8, 'C4'],
    ];
    for (const [b, l, p] of padChords) pushPitch(b, l, p, 1, b >= 16 ? kit.organ : kit.pad);

    // Track 2: Sparkling Pluck harp accompaniment (beats 16–40) + gentle prelude shimmer (beats 8–16)
    const harpBars: [number, string[]][] = [
      [8, ['F4', 'A4', 'C5', 'G4']],
      [12, ['G4', 'B4', 'D5', 'A4']],
      [16, ['C4', 'E4', 'G4', 'C5']],
      [20, ['A3', 'C4', 'E4', 'A4']],
      [24, ['F3', 'A3', 'C4', 'F4']],
      [28, ['G3', 'B3', 'D4', 'G4']],
      [32, ['F3', 'A3', 'C4', 'F4']],
      [36, ['C4', 'E4', 'G4', 'C5']],
    ];
    for (const [barStart, chord] of harpBars) {
      for (let step = 0; step < 8; step++) {
        pushPitch(barStart + step * 0.5, 0.4, chord[step % chord.length], 2, kit.pluck);
      }
    }

    // Track 3: Warm Sub Bass (enters softly halfway through Prelude at beat 8, full in Overworld)
    const bassNotes: [number, number, string][] = [
      [8, 3.8, 'F1'], [12, 3.8, 'G1'],
      [16, 1.9, 'C2'], [18, 1.9, 'G1'], [20, 1.9, 'A1'], [22, 1.9, 'E2'],
      [24, 1.9, 'F1'], [26, 1.9, 'C2'], [28, 1.9, 'D2'], [30, 1.9, 'G1'],
      [32, 1.9, 'F1'], [34, 0.95, 'Ab1'], [35, 0.95, 'Bb1'], [36, 3.8, 'C2'],
    ];
    for (const [b, l, p] of bassNotes) pushPitch(b, l, p, 3, kit.subBass);

    // Track 4: Gentle Tom swell into Overworld (beat 15) + Orchestral march percussion (beats 16–40)
    pushPitch(15.0, 0.4, 'G3', 4, kit.tom);
    pushPitch(15.5, 0.4, 'D3', 4, kit.tom);
    for (let beat = 16; beat < 40; beat++) {
      if (beat % 2 === 0) {
        notes.push({
          ...kit.kick,
          id: `game-ff-${seqId++}`,
          presetId: kit.kick.id,
          startTime: Math.round(beat * secPerBeat * 1000) / 1000,
          duration: 0.22,
          trackIndex: 4,
        });
      } else {
        notes.push({
          ...kit.snare,
          id: `game-ff-${seqId++}`,
          presetId: kit.snare.id,
          startTime: Math.round(beat * secPerBeat * 1000) / 1000,
          duration: 0.14,
          trackIndex: 4,
        });
      }
    }
    pushPitch(31.5, 0.4, 'G3', 4, kit.tom);
    pushPitch(39.5, 0.4, 'C3', 4, kit.tom);

    return { bpm, notes };
  }
}
