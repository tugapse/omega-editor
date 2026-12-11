import { SynthNote, SynthPreset } from '@editor/models/synth.types';
import { PRESET_COLORS } from './sound-mixer-state.service';

const NOTE_OFFSETS: Record<string, number> = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
};

/** Converts scientific pitch notation (e.g. "C5", "F#4") into Hz. */
function hz(pitch: string): number {
  const m = /^([A-G][#b]?)(-?\d)$/.exec(pitch);
  if (!m) return 440;
  const midi = (Number(m[2]) + 1) * 12 + NOTE_OFFSETS[m[1]];
  return Math.round(440 * Math.pow(2, (midi - 69) / 12) * 100) / 100;
}

interface MelodicHit {
  /** Beat index (in quarter-note beats at the song's BPM). */
  beat: number;
  /** Duration in beats. */
  len: number;
  pitch: string;
}

export interface GameDemoResult {
  bpm: number;
  notes: SynthNote[];
}

export const GAME_DEMO_IDS = ['chiptune_quest', 'boss_castle'] as const;
export type GameDemoId = (typeof GAME_DEMO_IDS)[number];

export function isGameDemo(id: string): id is GameDemoId {
  return (GAME_DEMO_IDS as readonly string[]).includes(id);
}

/**
 * Generates melodic, multi-track game-inspired mini songs with true musical pitches.
 */
export function buildGameDemoSong(id: GameDemoId, presets: SynthPreset[]): GameDemoResult {
  const fallback = presets[0];
  const kick = presets.find((p) => p.name === 'Deep Kick') ?? fallback;
  const snare = presets.find((p) => p.name.includes('Snare')) ?? fallback;
  const pluck = presets.find((p) => p.name === 'Pluck Synth') ?? fallback;
  const bass = presets.find((p) => p.name.includes('Bass')) ?? fallback;
  const pad = presets.find((p) => p.name === 'Pad Chord') ?? fallback;

  return id === 'chiptune_quest'
    ? buildKingdomQuest(kick, snare, pluck, bass, pad)
    : buildDarkCastleBoss(kick, snare, pluck, bass, pad);
}

/**
 * 1. "8-Bit Kingdom Quest" — upbeat NES-inspired adventure theme in C Major (136 BPM, 16 beats).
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
    name: '8-Bit Lead',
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
    name: 'Chip Harmony',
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
    name: 'Coin Arp',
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
      name: 'Bounce Bass',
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
 * 2. "Dark Castle Boss" — gothic-arcade dungeon/boss theme in D Harmonic Minor (144 BPM, 16 beats).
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

  // Track 0: Dramatic Castlevania-style D harmonic minor lead
  const lead: MelodicHit[] = [
    // Bar 1 (Dm)
    { beat: 0.0, len: 0.5, pitch: 'A4' }, { beat: 0.5, len: 0.5, pitch: 'D5' },
    { beat: 1.0, len: 0.5, pitch: 'F5' }, { beat: 1.5, len: 0.5, pitch: 'E5' },
    { beat: 2.0, len: 0.75, pitch: 'D5' }, { beat: 2.75, len: 0.25, pitch: 'C#5' },
    { beat: 3.0, len: 1.0, pitch: 'D5' },
    // Bar 2 (Bb -> A7)
    { beat: 4.0, len: 0.5, pitch: 'F5' }, { beat: 4.5, len: 0.5, pitch: 'G5' },
    { beat: 5.0, len: 0.5, pitch: 'A5' }, { beat: 5.5, len: 0.5, pitch: 'G5' },
    { beat: 6.0, len: 1.0, pitch: 'F5' }, { beat: 7.0, len: 1.0, pitch: 'E5' },
    // Bar 3 (Gm -> Dm)
    { beat: 8.0, len: 0.5, pitch: 'G5' }, { beat: 8.5, len: 0.5, pitch: 'F5' },
    { beat: 9.0, len: 0.5, pitch: 'E5' }, { beat: 9.5, len: 0.5, pitch: 'D5' },
    { beat: 10.0, len: 0.5, pitch: 'C#5' }, { beat: 10.5, len: 0.5, pitch: 'D5' },
    { beat: 11.0, len: 1.0, pitch: 'E5' },
    // Bar 4 (A7 -> Dm climax)
    { beat: 12.0, len: 0.5, pitch: 'A5' }, { beat: 12.5, len: 0.5, pitch: 'G5' },
    { beat: 13.0, len: 0.5, pitch: 'F5' }, { beat: 13.5, len: 0.5, pitch: 'E5' },
    { beat: 14.0, len: 0.5, pitch: 'C#5' }, { beat: 14.5, len: 0.5, pitch: 'E5' },
    { beat: 15.0, len: 1.0, pitch: 'D5' },
  ];
  pushMelodic(lead, 0, pluck, {
    name: 'Boss Lead',
    waveform: 'sawtooth',
    cutoff: 5200,
    distortionMix: 0.25,
    delayMix: 0.25,
    reverbMix: 0.35,
    chorusMix: 0.2,
    colorClass: PRESET_COLORS[0],
  });

  // Track 1: Gothic organ pad chords
  const organ: MelodicHit[] = [
    { beat: 0, len: 3.8, pitch: 'D4' },
    { beat: 4, len: 1.9, pitch: 'Bb3' },
    { beat: 6, len: 1.9, pitch: 'A3' },
    { beat: 8, len: 1.9, pitch: 'G3' },
    { beat: 10, len: 1.9, pitch: 'A3' },
    { beat: 12, len: 2.0, pitch: 'A3' },
    { beat: 14, len: 1.9, pitch: 'D4' },
  ];
  pushMelodic(organ, 1, pad, {
    name: 'Castle Organ',
    waveform: 'sawtooth',
    cutoff: 1600,
    reverbMix: 0.6,
    chorusMix: 0.5,
    lfoRate: 5,
    lfoDepth: 4,
    glideTime: 0,
    colorClass: PRESET_COLORS[5],
  });

  // Track 2: Rapid baroque 16th-note arpeggios
  const arpBars: [number, string[]][] = [
    [0, ['D4', 'F4', 'A4', 'D5']],
    [4, ['Bb3', 'D4', 'F4', 'Bb4']],
    [8, ['G3', 'Bb3', 'D4', 'G4']],
    [12, ['A3', 'C#4', 'E4', 'A4']],
  ];
  const arpHits: MelodicHit[] = [];
  for (const [barStart, chord] of arpBars) {
    for (let step = 0; step < 16; step++) {
      arpHits.push({ beat: barStart + step * 0.25, len: 0.2, pitch: chord[step % chord.length] });
    }
  }
  pushMelodic(arpHits, 2, pluck, {
    name: 'Harpsichord Arp',
    waveform: 'square',
    cutoff: 3200,
    delayMix: 0.2,
    reverbMix: 0.25,
    colorClass: PRESET_COLORS[6],
  });

  // Track 3: Galloping octave boss bassline
  const bassRoots: [number, string, string][] = [
    [0, 'D2', 'D3'], [4, 'Bb1', 'Bb2'], [8, 'G1', 'G2'], [12, 'A1', 'A2'],
  ];
  const bassHits: MelodicHit[] = [];
  for (const [barStart, low, high] of bassRoots) {
    for (let b = 0; b < 4; b++) {
      bassHits.push({ beat: barStart + b, len: 0.45, pitch: low });
      bassHits.push({ beat: barStart + b + 0.5, len: 0.4, pitch: high });
    }
  }
  pushMelodic(bassHits, 3, bass, {
    name: 'Gallop Bass',
    waveform: 'sawtooth',
    cutoff: 1100,
    distortionMix: 0.45,
    glideTime: 0,
    colorClass: PRESET_COLORS[3],
  });

  // Track 4: Driving double-kick + snare boss drums
  for (let beat = 0; beat < 16; beat++) {
    const isSnare = beat % 2 === 1;
    const src = isSnare ? snare : kick;
    notes.push({
      ...src,
      id: `game-dc-${seqId++}`,
      presetId: src.id,
      startTime: Math.round(beat * secPerBeat * 1000) / 1000,
      duration: isSnare ? 0.14 : 0.2,
      trackIndex: 4,
    });
    if (!isSnare) {
      // Extra driving off-beat kick for boss urgency
      notes.push({
        ...kick,
        id: `game-dc-${seqId++}`,
        presetId: kick.id,
        startTime: Math.round((beat + 0.5) * secPerBeat * 1000) / 1000,
        duration: 0.16,
        trackIndex: 4,
      });
    }
  }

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
