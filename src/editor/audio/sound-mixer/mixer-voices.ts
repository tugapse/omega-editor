import { SynthPreset } from '@editor/audio/sound-mixer/synth.types';

/**
 * @interface EnvelopeTiming
 * @description Defines the critical timestamps for shaping the amplitude envelope of a sound.
 */
export interface EnvelopeTiming {
  /** @description Time when the attack phase ends. */
  attackEnd: number;
  /** @description Time when the sustain phase ends. */
  sustainEnd: number;
  /** @description The absolute time when the note duration ends. */
  noteEnd: number;
  /** @description The time when the voice is fully stopped (after release). */
  stopTime: number;
}

/**
 * @interface ActiveVoice
 * @description Represents a currently playing, managed audio voice.
 */
export interface ActiveVoice {
  /** @readonly @description The scheduled time when this voice is intended to stop. */
  readonly stopTime: number;
  /**
   * @description Smoothly fades out over ~12ms and stops the voice without clicking.
   * @param {BaseAudioContext} ctx The audio context to perform the fade on.
   */
  fadeOutAndStop(ctx: BaseAudioContext): void;
  /**
   * @description Immediately disconnects every Web Audio node owned by this voice.
   */
  dispose(): void;
}

/** @type {WeakMap<BaseAudioContext, AudioBuffer>} */
const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();
/** @type {Map<number, Float32Array<ArrayBuffer>>} */
const distortionCurves = new Map<number, Float32Array<ArrayBuffer>>();

/** Plays the mixer's voices. */
export class MixerVoices {
  /**
   * Computes click-free attack/sustain/release timestamps that never invert or
   * overlap even for very short notes (e.g. 1/16th arpeggio hits).
   * @param {number} startTime The time when the note starts.
   * @param {number} rawDuration The raw duration of the note.
   * @param {boolean} isNoise Whether the sound source is white noise.
   * @returns {EnvelopeTiming} The calculated envelope timing structure.
   */
  static envelopeTiming(
    startTime: number,
    rawDuration: number,
    isNoise: boolean,
  ): EnvelopeTiming {
    const duration = Math.max(0.015, rawDuration);
    const attack = Math.min(isNoise ? 0.004 : 0.012, duration * 0.25);
    const release = Math.min(isNoise ? 0.03 : 0.06, duration * 0.45);
    const attackEnd = startTime + attack;
    const noteEnd = startTime + duration;
    const sustainEnd = Math.max(attackEnd, noteEnd - release);
    // Stop the oscillator/source slightly after the gain envelope reaches exact 0.
    const stopTime = noteEnd + 0.015;
    return { attackEnd, sustainEnd, noteEnd, stopTime };
  }

  /**
   * Click-free, leak-free Web Audio voice trigger.
   * Tracks every node created for a voice (source, LFO, envelope, filter, panner,
   * distortion, reverb/delay sends) and disconnects all of them when the voice ends.
   * @param {BaseAudioContext} ctx The audio context.
   * @param {AudioNode} destination The final audio destination node.
   * @param {AudioNode | undefined} reverbBus The reverb send bus, if applicable.
   * @param {AudioNode | undefined} delayBus The delay send bus, if applicable.
   * @param {Omit<SynthPreset, 'id'>} note The synthesizer preset configuration for this voice.
   * @param {number} startTime The scheduled start time for the note.
   * @param {object} [options={}] Configuration options for the voice.
   * @param {number} [options.prevFrequency] The frequency from the previous note for glide.
   * @param {number} [options.gainScale] A multiplier applied to the overall voice gain.
   * @param {(voice: ActiveVoice) => void} [options.onEnded] Callback executed when the voice finishes.
   * @returns {ActiveVoice} The managed voice object controlling playback.
   */
  static trigger(
    ctx: BaseAudioContext,
    destination: AudioNode,
    reverbBus: AudioNode | undefined,
    delayBus: AudioNode | undefined,
    note: Omit<SynthPreset, 'id'>,
    startTime: number,
    options: { prevFrequency?: number; gainScale?: number; onEnded?: (voice: ActiveVoice) => void } = {},
  ): ActiveVoice {
    const isNoise = note.waveform === 'noise';
    const safeStart = Math.max(startTime, ctx.currentTime);
    const env = MixerVoices.envelopeTiming(safeStart, note.duration, isNoise);
    const peakVolume = Math.max(0, Math.min(1, (options.gainScale ?? 1) * 0.55));

    const ownedNodes: AudioNode[] = [];

    const envelopeGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const panner = ctx.createStereoPanner();
    ownedNodes.push(envelopeGain, filter, panner);

    filter.type = isNoise ? 'highpass' : 'lowpass';
    const safeCutoff = Math.max(20, Math.min(ctx.sampleRate * 0.45, note.cutoff || 2000));
    filter.frequency.setValueAtTime(safeCutoff, safeStart);
    filter.Q.setValueAtTime(isNoise ? 1 : 1.5, safeStart);

    panner.pan.setValueAtTime(Math.max(-1, Math.min(1, note.pan || 0)), safeStart);

    // Smooth zero-to-zero envelope so notes never click at start or stop.
    envelopeGain.gain.setValueAtTime(0, safeStart);
    envelopeGain.gain.linearRampToValueAtTime(peakVolume, env.attackEnd);
    envelopeGain.gain.setValueAtTime(peakVolume, env.sustainEnd);
    envelopeGain.gain.linearRampToValueAtTime(0, env.noteEnd);

    envelopeGain.connect(filter);
    filter.connect(panner);
    panner.connect(destination);

    // Parallel FX sends — also tracked in ownedNodes so they disconnect on end!
    const sendScale = options.gainScale ?? 1;
    if (note.reverbMix > 0 && reverbBus && sendScale > 0) {
      const revSend = ctx.createGain();
      revSend.gain.setValueAtTime(note.reverbMix * 0.5 * sendScale, safeStart);
      panner.connect(revSend);
      revSend.connect(reverbBus);
      ownedNodes.push(revSend);
    }
    if (note.delayMix > 0 && delayBus && sendScale > 0) {
      const delSend = ctx.createGain();
      delSend.gain.setValueAtTime(note.delayMix * 0.45 * sendScale, safeStart);
      panner.connect(delSend);
      delSend.connect(delayBus);
      ownedNodes.push(delSend);
    }
    if (note.distortionMix > 0) {
      const shaper = ctx.createWaveShaper();
      shaper.curve = MixerVoices.distortionCurve(note.distortionMix);
      shaper.oversample = '2x';
      const distSend = ctx.createGain();
      distSend.gain.setValueAtTime(note.distortionMix * 0.35, safeStart);
      panner.connect(shaper);
      shaper.connect(distSend);
      distSend.connect(destination);
      ownedNodes.push(shaper, distSend);
    }

    let source: AudioScheduledSourceNode;
    let lfo: OscillatorNode | null = null;

    if (isNoise) {
      const noise = ctx.createBufferSource();
      noise.buffer = MixerVoices.whiteNoise(ctx);
      noise.loop = true;
      noise.connect(envelopeGain);
      noise.start(safeStart);
      noise.stop(env.stopTime);
      source = noise;
    } else {
      const osc = ctx.createOscillator();
      osc.type = note.waveform as OscillatorType;
      const freq = Math.max(20, note.frequency || 440);
      const prevFreq = options.prevFrequency;
      if (note.glideTime > 0 && prevFreq !== undefined && prevFreq > 0) {
        osc.frequency.setValueAtTime(prevFreq, safeStart);
        osc.frequency.exponentialRampToValueAtTime(freq, safeStart + Math.min(note.glideTime, note.duration));
      } else {
        osc.frequency.setValueAtTime(freq, safeStart);
      }

      if (note.lfoDepth > 0 && note.lfoRate > 0) {
        lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(note.lfoRate, safeStart);
        lfoGain.gain.setValueAtTime(note.lfoDepth, safeStart);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start(safeStart);
        lfo.stop(env.stopTime);
        ownedNodes.push(lfo, lfoGain);
      }

      osc.connect(envelopeGain);
      osc.start(safeStart);
      osc.stop(env.stopTime);
      source = osc;
    }
    ownedNodes.push(source);

    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      for (const node of ownedNodes) {
        try {
          node.disconnect();
        } catch {
          // Already disconnected
        }
      }
      ownedNodes.length = 0;
    };

    const voice: ActiveVoice = {
      stopTime: env.stopTime,
      fadeOutAndStop(audioCtx: BaseAudioContext) {
        if (disposed) return;
        const now = audioCtx.currentTime;
        const fadeEnd = now + 0.012;
        try {
          envelopeGain.gain.cancelScheduledValues(now);
          envelopeGain.gain.setValueAtTime(envelopeGain.gain.value, now);
          envelopeGain.gain.linearRampToValueAtTime(0, fadeEnd);
          source.stop(fadeEnd + 0.005);
          lfo?.stop(fadeEnd + 0.005);
        } catch {
          dispose();
        }
      },
      dispose,
    };

    source.onended = () => {
      dispose();
      options.onEnded?.(voice);
    };

    return voice;
  }

  /**
   * Retrieves or generates a pre-allocated white noise buffer for a given audio context.
   * @param {BaseAudioContext} ctx The audio context.
   * @returns {AudioBuffer} The white noise buffer.
   */
  private static whiteNoise(ctx: BaseAudioContext): AudioBuffer {
    let buf = noiseBuffers.get(ctx);
    if (!buf) {
      const length = Math.ceil(ctx.sampleRate * 2.0);
      buf = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      noiseBuffers.set(ctx, buf);
    }
    return buf;
  }

  /**
   * Retrieves or generates a distortion curve (WaveShaper data) based on the distortion amount.
   * @param {number} amount The desired distortion amount (0.0 to 1.0).
   * @returns {Float32Array<ArrayBuffer>} The pre-calculated distortion curve samples.
   */
  private static distortionCurve(amount: number): Float32Array<ArrayBuffer> {
    const key = Math.round(amount * 100);
    let curve = distortionCurves.get(key);
    if (!curve) {
      const k = amount * 100;
      const samples = 1024;
      curve = new Float32Array(samples);
      const deg = Math.PI / 180;
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
      }
      distortionCurves.set(key, curve);
    }
    return curve;
  }
}

