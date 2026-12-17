import { SynthNote } from '@editor/audio/sound-mixer/synth.types';

/**
 * Defines a single melodic hit event within a song sequence.
 */
export interface MelodicHit {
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
