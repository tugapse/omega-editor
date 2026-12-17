import { SynthNote, SynthPreset } from '@editor/audio/sound-mixer/synth.types';
import { PRESET_COLORS } from '../sound-mixer-state.service';
import { SongPitch } from './song-pitch';
import { MelodicHit, GameDemoResult } from './song';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.sound_mixer.game_demo_songs');

/** "8-Bit Kingdom Quest". */
export class KingdomQuestSong {
  /**
   * 1. "8-Bit Kingdom Quest" — upbeat NES-inspired adventure theme in C Major (136 BPM, 16 beats).
   * @param {SynthPreset} kick - The kick drum preset.
   * @param {SynthPreset} snare - The snare drum preset.
   * @param {SynthPreset} pluck - The pluck sound preset.
   * @param {SynthPreset} bass - The bass sound preset.
   * @param {SynthPreset} pad - The pad sound preset.
   * @returns {GameDemoResult} The song data for Kingdom Quest.
   */
  static build(
    kick: SynthPreset,
    snare: SynthPreset,
    pluck: SynthPreset,
    bass: SynthPreset,
    pad: SynthPreset,
  ): GameDemoResult {
    const bpm = 136;
    const secPerBeat = 60 / bpm;
    const notes: SynthNote[] = [];
    let seqId = 0;

    /**
     * Pushes a series of melodic hits into the main notes array, applying track-specific overrides.
     * @param {MelodicHit[]} hits - Array of melodic hits to process.
     * @param {number} trackIndex - The track index for the notes.
     * @param {SynthPreset} base - The base preset for this track.
     * @param {Partial<SynthPreset>} overrides - Specific overrides for this track instance.
     */
    const pushMelodic = (
      hits: MelodicHit[],
      trackIndex: number,
      base: SynthPreset,
      overrides: Partial<SynthPreset>,
    ) => {
      for (const h of hits) {
        notes.push({
          ...base,
          ...overrides,
          id: `game-kq-${seqId++}`,
          presetId: base.id,
          frequency: SongPitch.hz(h.pitch),
          startTime: Math.round(h.beat * secPerBeat * 1000) / 1000,
          duration: Math.max(0.06, Math.round(h.len * secPerBeat * 0.9 * 1000) / 1000),
          trackIndex,
        });
      }
    };

    // Track 0: Bouncy square-wave adventure lead
    const lead: MelodicHit[] = [
      // Bar 1 (C major)
      { beat: 0.0, len: 0.5, pitch: 'E5' }, { beat: 0.5, len: 0.5, pitch: 'E5' },
      { beat: 1.5, len: 0.5, pitch: 'E5' }, { beat: 2.5, len: 0.5, pitch: 'C5' },
      { beat: 3.0, len: 0.5, pitch: 'E5' }, { beat: 3.5, len: 0.5, pitch: 'G5' },
      // Bar 2 (G major -> C)
      { beat: 4.0, len: 1.0, pitch: 'G5' }, { beat: 5.5, len: 0.5, pitch: 'G4' },
      { beat: 6.0, len: 0.75, pitch: 'C5' }, { beat: 7.0, len: 0.5, pitch: 'G4' },
      { beat: 7.5, len: 0.5, pitch: 'E4' },
      // Bar 3 (F -> Am -> G)
      { beat: 8.0, len: 0.75, pitch: 'A4' }, { beat: 9.0, len: 0.5, pitch: 'B4' },
      { beat: 9.5, len: 0.5, pitch: 'A4' }, { beat: 10.0, len: 0.5, pitch: 'G4' },
      { beat: 10.5, len: 0.5, pitch: 'E5' }, { beat: 11.0, len: 0.5, pitch: 'G5' },
      { beat: 11.5, len: 0.5, pitch: 'A5' },
      // Bar 4 (F -> G -> C turnaround)
      { beat: 12.0, len: 0.5, pitch: 'F5' }, { beat: 12.5, len: 0.5, pitch: 'G5' },
      { beat: 13.5, len: 0.5, pitch: 'E5' }, { beat: 14.0, len: 0.5, pitch: 'C5' },
      { beat: 14.5, len: 0.5, pitch: 'D5' }, { beat: 15.0, len: 1.0, pitch: 'B4' },
    ];
    pushMelodic(lead, 0, pluck, {
      name: tr('label.eight_bit_lead'),
      waveform: 'square',
      cutoff: 4200,
      delayMix: 0.15,
      reverbMix: 0.15,
      chorusMix: 0.1,
      colorClass: PRESET_COLORS[2],
    });

    // Track 1: Warm harmony thirds
    const harmony: MelodicHit[] = [
      { beat: 0.0, len: 0.5, pitch: 'C5' }, { beat: 1.5, len: 0.5, pitch: 'C5' },
      { beat: 3.0, len: 0.5, pitch: 'C5' }, { beat: 4.0, len: 1.0, pitch: 'B4' },
      { beat: 6.0, len: 0.75, pitch: 'G4' }, { beat: 8.0, len: 0.75, pitch: 'F4' },
      { beat: 10.0, len: 0.5, pitch: 'E4' }, { beat: 11.5, len: 0.5, pitch: 'F5' },
      { beat: 12.0, len: 0.5, pitch: 'D5' }, { beat: 13.5, len: 0.5, pitch: 'C5' },
      { beat: 15.0, len: 1.0, pitch: 'G4' },
    ];
    pushMelodic(harmony, 1, pad, {
      name: tr('label.chip_harmony'),
      waveform: 'triangle',
      cutoff: 2600,
      reverbMix: 0.2,
      chorusMix: 0.25,
      lfoRate: 0,
      lfoDepth: 0,
      glideTime: 0,
      colorClass: PRESET_COLORS[4],
    });

    // Track 2: Sparkly chiptune arpeggio
    const arpChords: [number, string[]][] = [
      [0, ['C4', 'E4', 'G4', 'C5']],
      [4, ['G3', 'B3', 'D4', 'G4']],
      [8, ['F3', 'A3', 'C4', 'F4']],
      [12, ['G3', 'B3', 'D4', 'F4']],
    ];
    const arpHits: MelodicHit[] = [];
    for (const [barStart, chord] of arpChords) {
      for (let step = 0; step < 8; step++) {
        arpHits.push({ beat: barStart + step * 0.5, len: 0.35, pitch: chord[step % chord.length] });
      }
    }
    pushMelodic(arpHits, 2, pluck, {
      name: tr('label.coin_arp'),
      waveform: 'sawtooth',
      cutoff: 2200,
      delayMix: 0.2,
      reverbMix: 0.15,
      chorusMix: 0.2,
      colorClass: PRESET_COLORS[5],
    });

    // Track 3: Walking triangle/acid bassline
    const bassNotes: [number, string][] = [
      [0, 'C3'], [1, 'G2'], [2, 'C3'], [3, 'E3'],
      [4, 'G2'], [5, 'D3'], [6, 'G2'], [7, 'B2'],
      [8, 'F2'], [9, 'C3'], [10, 'A2'], [11, 'E2'],
      [12, 'F2'], [13, 'G2'], [14, 'C3'], [15, 'G2'],
    ];
    pushMelodic(
      bassNotes.map(([beat, pitch]) => ({ beat, len: 0.75, pitch })),
      3,
      bass,
      {
        name: tr('label.bounce_bass'),
        waveform: 'triangle',
        cutoff: 900,
        distortionMix: 0.1,
        glideTime: 0,
        colorClass: PRESET_COLORS[3],
      },
    );

    // Track 4: Punchy arcade drums (Kick on 1/3, Snare on 2/4)
    for (let beat = 0; beat < 16; beat++) {
      const isSnare = beat % 2 === 1;
      const src = isSnare ? snare : kick;
      notes.push({
        ...src,
        id: `game-kq-${seqId++}`,
        presetId: src.id,
        startTime: Math.round(beat * secPerBeat * 1000) / 1000,
        duration: isSnare ? 0.12 : 0.22,
        trackIndex: 4,
      });
    }

    return { bpm, notes };
  }
}
