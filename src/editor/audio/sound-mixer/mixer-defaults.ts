import { MixerTrack, SynthPreset } from '@editor/audio/sound-mixer/synth.types';
import { PRESET_COLORS } from './sound-mixer-state.service';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.sound_mixer.sound_mixer_state');

/** The presets and tracks a new mix starts with. */
export class MixerDefaults {
  /**
   * @function createDefaultPresets
   * @description Creates and returns a predefined array of standard sound presets for the mixer.
   * @returns {SynthPreset[]} An array of default SynthPreset objects.
   */
  static presets(): SynthPreset[] {
    return [
      // Drums & Rhythm
      { id: 'p1', name: 'Deep Kick', category: 'drums', waveform: 'sine', frequency: 52, cutoff: 200, duration: 0.28, colorClass: PRESET_COLORS[0], delayMix: 0, lfoRate: 0, lfoDepth: 0, reverbMix: 0, distortionMix: 0.2, pan: 0, chorusMix: 0, glideTime: 0 },
      { id: 'p2', name: 'White Noise Snare', category: 'drums', waveform: 'noise', frequency: 1000, cutoff: 6500, duration: 0.14, colorClass: PRESET_COLORS[1], delayMix: 0, lfoRate: 0, lfoDepth: 0, reverbMix: 0.25, distortionMix: 0, pan: 0, chorusMix: 0, glideTime: 0 },
      { id: 'p7', name: 'Closed Hi-Hat', category: 'drums', waveform: 'noise', frequency: 4000, cutoff: 8500, duration: 0.05, colorClass: PRESET_COLORS[1], delayMix: 0, lfoRate: 0, lfoDepth: 0, reverbMix: 0.05, distortionMix: 0, pan: 0.15, chorusMix: 0, glideTime: 0 },
      { id: 'p8', name: 'Open Hi-Hat', category: 'drums', waveform: 'noise', frequency: 3500, cutoff: 7000, duration: 0.24, colorClass: PRESET_COLORS[1], delayMix: 0, lfoRate: 0, lfoDepth: 0, reverbMix: 0.2, distortionMix: 0, pan: -0.15, chorusMix: 0, glideTime: 0 },
      { id: 'p9', name: 'Tom Drum', category: 'drums', waveform: 'sine', frequency: 125, cutoff: 500, duration: 0.22, colorClass: PRESET_COLORS[0], delayMix: 0, lfoRate: 0, lfoDepth: 0, reverbMix: 0.15, distortionMix: 0.1, pan: 0, chorusMix: 0, glideTime: 0.06 },

      // Bass
      { id: 'p10', name: 'Sub Bass', category: 'bass', waveform: 'triangle', frequency: 55, cutoff: 360, duration: 0.6, colorClass: PRESET_COLORS[3], delayMix: 0, lfoRate: 0, lfoDepth: 0, reverbMix: 0, distortionMix: 0.05, pan: 0, chorusMix: 0, glideTime: 0.04 },
      { id: 'p4', name: 'Acid Bass', category: 'bass', waveform: 'square', frequency: 65, cutoff: 800, duration: 0.8, colorClass: PRESET_COLORS[3], delayMix: 0, lfoRate: 0, lfoDepth: 0, reverbMix: 0, distortionMix: 0.6, pan: 0, chorusMix: 0, glideTime: 0.1 },

      // Melodic & Harmonic Synths
      { id: 'p11', name: '8-Bit Lead', category: 'synth', waveform: 'square', frequency: 523.25, cutoff: 4200, duration: 0.3, colorClass: PRESET_COLORS[2], delayMix: 0.15, lfoRate: 0, lfoDepth: 0, reverbMix: 0.15, distortionMix: 0, pan: 0, chorusMix: 0.1, glideTime: 0 },
      { id: 'p3', name: 'Pluck Synth', category: 'synth', waveform: 'sawtooth', frequency: 440, cutoff: 1500, duration: 0.2, colorClass: PRESET_COLORS[2], delayMix: 0.3, lfoRate: 0, lfoDepth: 0, reverbMix: 0.2, distortionMix: 0, pan: 0, chorusMix: 0.4, glideTime: 0 },
      { id: 'p12', name: 'Bell Chime', category: 'synth', waveform: 'sine', frequency: 880, cutoff: 6000, duration: 0.75, colorClass: PRESET_COLORS[7], delayMix: 0.25, lfoRate: 0, lfoDepth: 0, reverbMix: 0.55, distortionMix: 0, pan: 0, chorusMix: 0.35, glideTime: 0 },
      { id: 'p13', name: 'Organ Brass', category: 'synth', waveform: 'sawtooth', frequency: 329.63, cutoff: 1800, duration: 0.9, colorClass: PRESET_COLORS[5], delayMix: 0.1, lfoRate: 5, lfoDepth: 4, reverbMix: 0.45, distortionMix: 0.1, pan: 0, chorusMix: 0.4, glideTime: 0 },
      { id: 'p6', name: 'Pad Chord', category: 'synth', waveform: 'sine', frequency: 261.63, cutoff: 1000, duration: 2.0, colorClass: PRESET_COLORS[5], delayMix: 0, lfoRate: 4, lfoDepth: 8, reverbMix: 0.8, distortionMix: 0, pan: 0, chorusMix: 0.8, glideTime: 0.5 },

      // Game & UI FX
      { id: 'p14', name: 'Coin Pickup', category: 'fx', waveform: 'square', frequency: 987.77, cutoff: 6500, duration: 0.12, colorClass: PRESET_COLORS[4], delayMix: 0.2, lfoRate: 0, lfoDepth: 0, reverbMix: 0.15, distortionMix: 0, pan: 0, chorusMix: 0, glideTime: 0 },
      { id: 'p5', name: 'Laser FX', category: 'fx', waveform: 'sawtooth', frequency: 1200, cutoff: 6000, duration: 0.4, colorClass: PRESET_COLORS[4], delayMix: 0.2, lfoRate: 15, lfoDepth: 200, reverbMix: 0.5, distortionMix: 0.1, pan: 0, chorusMix: 0.5, glideTime: 0 },
      { id: 'p15', name: 'Impact Boom', category: 'fx', waveform: 'sine', frequency: 42, cutoff: 260, duration: 0.55, colorClass: PRESET_COLORS[6], delayMix: 0.1, lfoRate: 0, lfoDepth: 0, reverbMix: 0.4, distortionMix: 0.45, pan: 0, chorusMix: 0, glideTime: 0 },
    ];
  }

  /**
   * @function createDefaultTracks
   * @description Creates a specified number of default mixer tracks.
   * @param {number} [count=5] The number of tracks to create.
   * @returns {MixerTrack[]} An array of default MixerTrack objects.
   */
  static tracks(count = 5): MixerTrack[] {
    return Array.from({ length: count }, (_, i) => ({
      id: `track-${i + 1}`,
      name: tr('track.default_name', { value1: i + 1 }),
      muted: false,
      solo: false,
      volume: 1,
    }));
  }
}
