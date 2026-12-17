/**
 * @fileoverview Defines the core data structures for the Omega Editor's synthesis engine,
 * including presets, notes, mixer tracks, and overall project state.
 */
export type PresetCategory = 'drums' | 'bass' | 'synth' | 'fx';

/**
 * @interface SynthPreset
 * @description Defines the parameters for a single sound preset.
 */
export interface SynthPreset {
  /** Unique identifier for the preset. */
  id: string;
  /** Human-readable name of the preset. */
  name: string;
  /** The category this preset belongs to (e.g., 'drums', 'synth'). */
  category?: PresetCategory;
  /** The primary waveform type for the oscillator. */
  waveform: OscillatorType | 'noise';
  /** The base frequency of the oscillator. */
  frequency: number;
  /** The cutoff frequency for the filter. */
  cutoff: number;
  /** The duration of the sound event. */
  duration: number;
  /** CSS class used for visual representation in the UI. */
  colorClass: string;
  /** The mix level for the delay effect. */
  delayMix: number;
  /** The rate of the Low Frequency Oscillator (LFO). */
  lfoRate: number;
  /** The depth/intensity of the LFO modulation. */
  lfoDepth: number;
  /** The mix level for the reverb effect. */
  reverbMix: number;
  /** The mix level for the distortion effect. */
  distortionMix: number;
  /** The stereo panning value (-1 to 1). */
  pan: number;
  /** The mix level for the chorus effect. */
  chorusMix: number;
  /** The time taken for pitch modulation (glide). */
  glideTime: number;
}

/**
 * @interface SynthNote
 * @description Represents a specific instance of a sound note played within a sequence.
 * @extends SynthPreset
 */
export interface SynthNote extends SynthPreset {
  /** Unique identifier for this specific note instance. */
  id: string;
  /** Links back to the originating preset so preset edits stay synced even after renames. */
  presetId?: string;
  /** The time in the sequence when this note starts. */
  startTime: number;
  /** The index of the mixer track this note belongs to. */
  trackIndex: number;
}

/**
 * @interface MixerTrack
 * @description Defines a single track within the project mixer.
 */
export interface MixerTrack {
  /** Unique identifier for the track. */
  id: string;
  /** Name of the track. */
  name: string;
  /** Whether the track is currently muted. */
  muted: boolean;
  /** Whether the track is currently soloed. */
  solo: boolean;
  /** Linear gain from 0 to 1 applied to the track's volume. */
  volume: number;
}

/**
 * @interface PatternPresetNote
 * @description Represents a single sound note contained within a compound pattern preset,
 * positioned relative to the pattern's origin.
 */
export interface PatternPresetNote {
  /** The note data, excluding IDs and timing information specific to the sequence. */
  note: Omit<SynthNote, 'id' | 'startTime' | 'trackIndex'>;
  /** The time offset of this note within the pattern. */
  offsetTime: number;
  /** The track offset of this note within the pattern. */
  trackOffset: number;
}

/**
 * @interface SoundPatternPreset
 * @description A reusable multi-sound preset created from a timeline selection,
 * containing multiple notes arranged over time.
 */
export interface SoundPatternPreset {
  /** Unique identifier for the pattern preset. */
  id: string;
  /** Name of the pattern preset. */
  name: string;
  /** CSS class used for visual representation. */
  colorClass: string;
  /** The total duration of the pattern. */
  duration: number;
  /** Array of notes contained within this pattern. */
  notes: PatternPresetNote[];
}

/**
 * @interface ClipboardNote
 * @description Represents a note structure copied to the clipboard, containing timing offsets.
 */
export interface ClipboardNote {
  /** The note data, excluding IDs and sequence timing information. */
  note: Omit<SynthNote, 'id' | 'startTime' | 'trackIndex'>;
  /** The time offset of the note. */
  offsetTime: number;
  /** The track offset of the note. */
  trackOffset: number;
}

/**
 * @type {0 | 1 | 2 | 4}
 * @description Defines the allowed subdivisions for snapping notes to a grid.
 */
export type SnapSubdivision = 0 | 1 | 2 | 4;

/**
 * @interface MixerProjectData
 * @description The complete state object representing the entire musical project.
 */
export interface MixerProjectData {
  /** The version number of the project data schema. */
  version: 1;
  /** The tempo of the project in Beats Per Minute (BPM). */
  bpm: number;
  /** Whether the project is set to loop indefinitely. */
  loop: boolean;
  /** Array of all defined mixer tracks. */
  tracks: MixerTrack[];
  /** Array of all available sound presets. */
  presets: SynthPreset[];
  /** Array of reusable sound pattern presets. */
  patterns: SoundPatternPreset[];
  /** The main sequence of notes currently playing in the project. */
  sequence: SynthNote[];
}