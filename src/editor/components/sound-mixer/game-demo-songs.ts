import { SynthNote, SynthPreset } from '@editor/models/synth.types';
import { PRESET_COLORS } from './sound-mixer-state.service';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.sound_mixer.game_demo_songs');

/**
 * Maps musical note names to their corresponding MIDI offset values.
 * @type {Record<string, number>}
 */
const NOTE_OFFSETS: Record<string, number> = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
};

/**
 * Converts scientific pitch notation (e.g. "C5", "F#4") into Hz.
 * @param {string} pitch - The pitch in scientific notation (e.g., "C5").
 * @returns {number} The frequency in Hz, defaulting to 440 if the format is invalid.
 */
function hz(pitch: string): number {
  const m = /^([A-G][#b]?)(-?\d)$/.exec(pitch);
  if (!m) return 440;
  const midi = (Number(m[2]) + 1) * 12 + NOTE_OFFSETS[m[1]];
  return Math.round(440 * Math.pow(2, (midi - 69) / 12) * 100) / 100;
}

/**
 * Defines a single melodic hit event within a song sequence.
 */
interface MelodicHit {
  /** Beat index (in quarter-note beats at the song's BPM). */
  beat: number;
  /** Duration in beats. */
  len: number;
  pitch: string;
}

/**
 * Represents the final structure of a generated game demo song.
 */
export interface GameDemoResult {
  bpm: number;
  notes: SynthNote[];
}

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

/**
 * Checks if a given string ID corresponds to one of the defined game demo songs.
 * @param {string} id - The ID to check.
 * @returns {id is GameDemoId} True if the ID is recognized.
 */
export function isGameDemo(id: string): id is GameDemoId {
  return (GAME_DEMO_IDS as readonly string[]).includes(id);
}

/**
 * Generates melodic, multi-track game-inspired mini songs with true musical pitches based on the provided ID and synth presets.
 * @param {GameDemoId} id - The identifier for the specific song to build.
 * @param {SynthPreset[]} presets - An array of available synthesizer presets.
 * @returns {GameDemoResult} The structured result containing BPM and all generated notes.
 */
export function buildGameDemoSong(id: GameDemoId, presets: SynthPreset[]): GameDemoResult {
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
      return buildKingdomQuest(kick, snare, pluck, bass, pad);
    case 'boss_castle':
      return buildDarkCastleBoss(kick, snare, pluck, bass, pad);
    case 'cyber_chase':
      return buildNeonCyberChase({ kick, snare, closedHat, openHat, tom, subBass, lead8, organ, boom });
    case 'crystal_cavern':
      return buildCrystalCavern({ kick, closedHat, tom, subBass, bell, pad, organ, coin });
    case 'green_hill_sprint':
      return buildEmeraldHillSprint({ kick, snare, closedHat, openHat, tom, subBass, lead8, bell, organ, pluck });
    case 'crystal_prelude':
      return buildCrystalPrelude({ kick, snare, closedHat, tom, subBass, lead8, bell, pluck, organ, pad });
  }
}

/**
 * 1. "8-Bit Kingdom Quest" — upbeat NES-inspired adventure theme in C Major (136 BPM, 16 beats).
 * @param {SynthPreset} kick - The kick drum preset.
 * @param {SynthPreset} snare - The snare drum preset.
 * @param {SynthPreset} pluck - The pluck sound preset.
 * @param {SynthPreset} bass - The bass sound preset.
 * @param {SynthPreset} pad - The pad sound preset.
 * @returns {GameDemoResult} The song data for Kingdom Quest.
 */
function buildKingdomQuest(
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
        frequency: hz(h.pitch),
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
function buildDarkCastleBoss(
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
        frequency: hz(h.pitch),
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
function buildNeonCyberChase(kit: {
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
      frequency: hz(pitch),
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
function buildCrystalCavern(kit: {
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
      frequency: hz(pitch),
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
function buildEmeraldHillSprint(kit: {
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
      frequency: hz(pitch),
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
function buildCrystalPrelude(kit: {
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
      frequency: hz(pitch),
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

/**
 * Replaces the flat single-pitch track frequencies on legacy demo songs with
 * bar-aware musical chord progressions and lead/arp variations.
 * @param {string} type - The genre type string (e.g., 'techno', 'synthwave').
 * @param {SynthNote[]} notes - The original array of SynthNotes.
 * @returns {SynthNote[]} A new array of SynthNotes with musically tuned frequencies.
 */
export function applyMusicalTuning(type: string, notes: SynthNote[]): SynthNote[] {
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
      frequency: hz(pitch),
    };
  });
}