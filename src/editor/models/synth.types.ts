export type PresetCategory = 'drums' | 'bass' | 'synth' | 'fx';

export interface SynthPreset {
  id: string;
  name: string;
  category?: PresetCategory;
  waveform: OscillatorType | 'noise';
  frequency: number;
  cutoff: number;
  duration: number;
  colorClass: string;
  delayMix: number;
  lfoRate: number;
  lfoDepth: number;
  reverbMix: number;
  distortionMix: number;
  pan: number;
  chorusMix: number;
  glideTime: number;
}

export interface SynthNote extends SynthPreset {
  id: string;
  /** Links back to the originating preset so preset edits stay synced even after renames. */
  presetId?: string;
  startTime: number;
  trackIndex: number;
}

export interface MixerTrack {
  id: string;
  name: string;
  muted: boolean;
  solo: boolean;
  /** Linear gain from 0 to 1. */
  volume: number;
}

/** One sound inside a compound pattern preset, positioned relative to the pattern's origin. */
export interface PatternPresetNote {
  note: Omit<SynthNote, 'id' | 'startTime' | 'trackIndex'>;
  offsetTime: number;
  trackOffset: number;
}

/** Reusable multi-sound preset created from a timeline selection. */
export interface SoundPatternPreset {
  id: string;
  name: string;
  colorClass: string;
  duration: number;
  notes: PatternPresetNote[];
}

export interface ClipboardNote {
  note: Omit<SynthNote, 'id' | 'startTime' | 'trackIndex'>;
  offsetTime: number;
  trackOffset: number;
}

export type SnapSubdivision = 0 | 1 | 2 | 4;

export interface MixerProjectData {
  version: 1;
  bpm: number;
  loop: boolean;
  tracks: MixerTrack[];
  presets: SynthPreset[];
  patterns: SoundPatternPreset[];
  sequence: SynthNote[];
}
