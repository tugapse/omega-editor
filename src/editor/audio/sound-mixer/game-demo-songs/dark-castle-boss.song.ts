import { SynthNote, SynthPreset } from '@editor/audio/sound-mixer/synth.types';
import { PRESET_COLORS } from '../sound-mixer-state.service';
import { SongPitch } from './song-pitch';
import { MelodicHit, GameDemoResult } from './song';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.sound_mixer.game_demo_songs');

/** "Dark Castle Boss". */
export class DarkCastleBossSong {
  /**
   * 2. "Dark Castle Boss" — structured 32-beat (~13.3s at 144 BPM) gothic-arcade dungeon theme
   * in D Harmonic Minor with Intro (0–8), Main Theme (8–24), and Climax Turnaround (24–32)
   * that resolves cleanly back into beat 0 on loop.
   * @param {SynthPreset} kick - The kick drum preset.
   * @param {SynthPreset} snare - The snare drum preset.
   * @param {SynthPreset} pluck - The pluck sound preset.
   * @param {SynthPreset} bass - The bass sound preset.
   * @param {SynthPreset} pad - The pad sound preset.
   * @returns {GameDemoResult} The song data for Dark Castle Boss.
   */
  static build(
    kick: SynthPreset,
    snare: SynthPreset,
    pluck: SynthPreset,
    bass: SynthPreset,
    pad: SynthPreset,
  ): GameDemoResult {
    const bpm = 144;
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
          id: `game-dc-${seqId++}`,
          presetId: base.id,
          frequency: SongPitch.hz(h.pitch),
          startTime: Math.round(h.beat * secPerBeat * 1000) / 1000,
          duration: Math.max(0.06, Math.round(h.len * secPerBeat * 0.9 * 1000) / 1000),
          trackIndex,
        });
      }
    };

    // Track 0: Lead — Intro motif (0–8), Main Theme (8–24), Climax & Turnaround (24–32)
    const lead: MelodicHit[] = [
      // --- INTRO (beats 0–8): ominous sparse motif ---
      { beat: 0.0, len: 1.5, pitch: 'D5' }, { beat: 1.5, len: 0.5, pitch: 'F5' },
      { beat: 2.0, len: 1.5, pitch: 'E5' }, { beat: 3.5, len: 0.5, pitch: 'C#5' },
      { beat: 4.0, len: 1.5, pitch: 'D5' }, { beat: 5.5, len: 0.5, pitch: 'A4' },
      { beat: 6.0, len: 1.0, pitch: 'Bb4' }, { beat: 7.0, len: 0.5, pitch: 'A4' },
      { beat: 7.5, len: 0.5, pitch: 'C#5' },

      // --- MAIN THEME A (beats 8–16): driving Castlevania-style riff ---
      { beat: 8.0, len: 0.5, pitch: 'A4' }, { beat: 8.5, len: 0.5, pitch: 'D5' },
      { beat: 9.0, len: 0.5, pitch: 'F5' }, { beat: 9.5, len: 0.5, pitch: 'E5' },
      { beat: 10.0, len: 0.75, pitch: 'D5' }, { beat: 10.75, len: 0.25, pitch: 'C#5' },
      { beat: 11.0, len: 1.0, pitch: 'D5' },
      { beat: 12.0, len: 0.5, pitch: 'F5' }, { beat: 12.5, len: 0.5, pitch: 'G5' },
      { beat: 13.0, len: 0.5, pitch: 'A5' }, { beat: 13.5, len: 0.5, pitch: 'G5' },
      { beat: 14.0, len: 1.0, pitch: 'F5' }, { beat: 15.0, len: 1.0, pitch: 'E5' },

      // --- MAIN THEME B (beats 16–24): heroic counter-phrase ---
      { beat: 16.0, len: 0.5, pitch: 'G5' }, { beat: 16.5, len: 0.5, pitch: 'F5' },
      { beat: 17.0, len: 0.5, pitch: 'E5' }, { beat: 17.5, len: 0.5, pitch: 'D5' },
      { beat: 18.0, len: 0.5, pitch: 'C#5' }, { beat: 18.5, len: 0.5, pitch: 'D5' },
      { beat: 19.0, len: 1.0, pitch: 'E5' },
      { beat: 20.0, len: 0.5, pitch: 'A5' }, { beat: 20.5, len: 0.5, pitch: 'G5' },
      { beat: 21.0, len: 0.5, pitch: 'F5' }, { beat: 21.5, len: 0.5, pitch: 'E5' },
      { beat: 22.0, len: 1.0, pitch: 'F5' }, { beat: 23.0, len: 1.0, pitch: 'D5' },

      // --- CLIMAX & LOOP TURNAROUND (beats 24–32): high climb resolving to D5 at beat 0 ---
      { beat: 24.0, len: 0.75, pitch: 'Bb5' }, { beat: 24.75, len: 0.25, pitch: 'A5' },
      { beat: 25.0, len: 0.5, pitch: 'G5' }, { beat: 25.5, len: 0.5, pitch: 'F5' },
      { beat: 26.0, len: 1.0, pitch: 'A5' }, { beat: 27.0, len: 1.0, pitch: 'F5' },
      { beat: 28.0, len: 0.5, pitch: 'E5' }, { beat: 28.5, len: 0.5, pitch: 'F5' },
      { beat: 29.0, len: 0.5, pitch: 'G5' }, { beat: 29.5, len: 0.5, pitch: 'A5' },
      { beat: 30.0, len: 0.5, pitch: 'G5' }, { beat: 30.5, len: 0.5, pitch: 'F5' },
      { beat: 31.0, len: 0.5, pitch: 'E5' }, { beat: 31.5, len: 0.5, pitch: 'C#5' },
    ];
    pushMelodic(lead, 0, pluck, {
      name: tr('label.boss_lead'),
      waveform: 'sawtooth',
      cutoff: 5200,
      distortionMix: 0.25,
      delayMix: 0.22,
      reverbMix: 0.3,
      chorusMix: 0.2,
      colorClass: PRESET_COLORS[0],
    });

    // Track 1: Gothic organ pads across all 32 beats
    const organ: MelodicHit[] = [
      // Intro
      { beat: 0, len: 3.8, pitch: 'D4' },
      { beat: 4, len: 1.9, pitch: 'D4' },
      { beat: 6, len: 1.9, pitch: 'A3' },
      // Main Theme
      { beat: 8, len: 3.8, pitch: 'D4' },
      { beat: 12, len: 1.9, pitch: 'Bb3' },
      { beat: 14, len: 1.9, pitch: 'A3' },
      { beat: 16, len: 1.9, pitch: 'G3' },
      { beat: 18, len: 1.9, pitch: 'A3' },
      { beat: 20, len: 1.9, pitch: 'A3' },
      { beat: 22, len: 1.9, pitch: 'D4' },
      // Climax & Turnaround (Bb -> Dm -> A7 tension)
      { beat: 24, len: 1.9, pitch: 'Bb3' },
      { beat: 26, len: 1.9, pitch: 'D4' },
      { beat: 28, len: 3.8, pitch: 'A3' },
    ];
    pushMelodic(organ, 1, pad, {
      name: tr('label.castle_organ'),
      waveform: 'sawtooth',
      cutoff: 1600,
      reverbMix: 0.55,
      chorusMix: 0.45,
      lfoRate: 5,
      lfoDepth: 4,
      glideTime: 0,
      colorClass: PRESET_COLORS[5],
    });

    // Track 2: Baroque arpeggios (8th notes in Intro, 16th notes in Main & Climax)
    const arpHits: MelodicHit[] = [];
    const introArp: [number, string[]][] = [
      [0, ['D4', 'F4', 'A4', 'D5']],
      [4, ['D4', 'F4', 'A4', 'C#5']],
    ];
    for (const [barStart, chord] of introArp) {
      for (let step = 0; step < 8; step++) {
        arpHits.push({ beat: barStart + step * 0.5, len: 0.4, pitch: chord[step % chord.length] });
      }
    }
    const mainArpBars: [number, string[]][] = [
      [8, ['D4', 'F4', 'A4', 'D5']],
      [12, ['Bb3', 'D4', 'F4', 'Bb4']],
      [16, ['G3', 'Bb3', 'D4', 'G4']],
      [20, ['A3', 'C#4', 'E4', 'A4']],
      [24, ['Bb3', 'D4', 'F4', 'Bb4']],
      [28, ['A3', 'C#4', 'E4', 'G4']],
    ];
    for (const [barStart, chord] of mainArpBars) {
      for (let step = 0; step < 16; step++) {
        arpHits.push({ beat: barStart + step * 0.25, len: 0.2, pitch: chord[step % chord.length] });
      }
    }
    pushMelodic(arpHits, 2, pluck, {
      name: tr('label.harpsichord_arp'),
      waveform: 'square',
      cutoff: 3000,
      delayMix: 0.18,
      reverbMix: 0.22,
      colorClass: PRESET_COLORS[6],
    });

    // Track 3: Creeping intro bass (0–8) -> Galloping octave bass (8–32)
    const bassHits: MelodicHit[] = [
      { beat: 0, len: 1.8, pitch: 'D2' }, { beat: 2, len: 1.8, pitch: 'C#2' },
      { beat: 4, len: 1.8, pitch: 'D2' }, { beat: 6, len: 0.9, pitch: 'Bb1' },
      { beat: 7, len: 0.9, pitch: 'A1' },
    ];
    const gallopBars: [number, string, string][] = [
      [8, 'D2', 'D3'], [12, 'Bb1', 'Bb2'], [16, 'G1', 'G2'],
      [20, 'A1', 'A2'], [24, 'Bb1', 'Bb2'], [28, 'A1', 'A2'],
    ];
    for (const [barStart, low, high] of gallopBars) {
      for (let b = 0; b < 4; b++) {
        bassHits.push({ beat: barStart + b, len: 0.45, pitch: low });
        bassHits.push({ beat: barStart + b + 0.5, len: 0.4, pitch: high });
      }
    }
    pushMelodic(bassHits, 3, bass, {
      name: tr('label.gallop_bass'),
      waveform: 'sawtooth',
      cutoff: 1100,
      distortionMix: 0.4,
      glideTime: 0,
      colorClass: PRESET_COLORS[3],
    });

    // Track 4: Percussion — sparse intro pulse -> full boss drums -> turnaround snare roll
    const pushDrum = (beat: number, src: SynthPreset, duration: number) => {
      notes.push({
        ...src,
        id: `game-dc-${seqId++}`,
        presetId: src.id,
        startTime: Math.round(beat * secPerBeat * 1000) / 1000,
        duration,
        trackIndex: 4,
      });
    };

    // Intro heartbeat kick + snare build into beat 8
    for (let beat = 0; beat < 7; beat += 2) pushDrum(beat, kick, 0.22);
    pushDrum(7.0, snare, 0.14);
    pushDrum(7.5, snare, 0.12);
    pushDrum(7.75, snare, 0.1);

    // Main Theme & Climax driving double-kick + snare (beats 8–30)
    for (let beat = 8; beat < 30; beat++) {
      const isSnare = beat % 2 === 1;
      pushDrum(beat, isSnare ? snare : kick, isSnare ? 0.14 : 0.2);
      if (!isSnare) pushDrum(beat + 0.5, kick, 0.16);
    }

    // Final turnaround snare fill (beats 30–32) leading cleanly back into beat 0
    pushDrum(30.0, kick, 0.18);
    pushDrum(30.5, snare, 0.12);
    pushDrum(31.0, snare, 0.12);
    pushDrum(31.25, snare, 0.1);
    pushDrum(31.5, snare, 0.1);
    pushDrum(31.75, snare, 0.1);

    return { bpm, notes };
  }
}
