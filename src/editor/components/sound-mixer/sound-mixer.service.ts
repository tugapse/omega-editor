import { Injectable, inject, signal, effect } from '@angular/core';
import { SoundPatternPreset, SynthNote, SynthPreset } from '@editor/models/synth.types';
import { AudioService } from '@editor/services/audio.service';
import { AudioEngine } from 'omega-game-engine';
import { SoundMixerStateService } from './sound-mixer-state.service';
import { applyMusicalTuning, buildGameDemoSong, isGameDemo } from './game-demo-songs';
import { ActiveVoice, triggerManagedVoice } from './mixer-voice-engine';

const MAX_ACTIVE_VOICES = 48;
const SCHEDULER_INTERVAL_MS = 25;
const LOOKAHEAD_SEC = 0.16;

/**
 * @class SoundMixerPlaybackService
 * @description Manages the playback, scheduling, and rendering of musical sequences using the Web Audio API.
 * It handles timing, polyphony management, and provides methods for live playback, previewing, and exporting audio.
 */
@Injectable()
export class SoundMixerPlaybackService {
  private audioService = inject(AudioService);
  private state = inject(SoundMixerStateService);

  // Single source of truth for sequence & duration lives in SoundMixerStateService.
  readonly sequence = this.state.sequence;
  readonly totalDuration = this.state.totalDuration;

  readonly isPlaying = signal(false);
  readonly isPaused = signal(false);
  readonly isExporting = signal(false);
  readonly playbackTime = signal(0);

  private activeVoices = new Set<ActiveVoice>();
  private playheadAnimationId: number | null = null;
  private schedulerTimerId: ReturnType<typeof setInterval> | null = null;
  private lastFreqByTrack: Record<number, number> = {};
  private frameCallback: ((time: number) => void) | null = null;
  private trackGains = new Map<number, GainNode>();

  /** AudioContext timestamp corresponding to song time 0 of the current loop pass. */
  private songOriginCtxTime = 0;
  /** Song-time cursor up to which notes have already been scheduled in the current pass. */
  private scheduledSongCursor = 0;

  private engine!: AudioEngine;

  /**
   * @constructor
   * Initializes the service and sets up an Angular effect to keep track gains synchronized with state changes.
   */
  constructor() {
    // Keep live track gains and master gain synchronized while audio is running.
    effect(() => {
      const tracks = this.state.tracks();
      const master = this.state.masterVolume();
      if (!this.engine) return;
      const now = this.engine.getContext().currentTime;
      this.engine.getSynthBus().gain.setTargetAtTime(master, now, 0.015);
      tracks.forEach((_, idx) => {
        const gain = this.trackGains.get(idx);
        if (gain) {
          gain.gain.setTargetAtTime(this.state.trackEffectiveGain(idx), now, 0.015);
        }
      });
    });
  }

  /**
   * @method initAudio
   * @description Initializes the AudioService and returns the underlying AudioContext.
   * @returns {AudioContext} The initialized AudioContext.
   */
  private initAudio(): AudioContext {
    this.audioService.init();
    this.engine = this.audioService.engine;
    const ctx = this.engine.getContext();
    this.engine.getSynthBus().gain.setTargetAtTime(this.state.masterVolume(), ctx.currentTime, 0.01);
    return ctx;
  }

  /**
   * @method getTrackGain
   * @description Retrieves or creates a GainNode for a specific track index, connecting it to the synth bus.
   * @param {number} trackIndex The index of the track.
   * @returns {GainNode} The GainNode associated with the track.
   */
  private getTrackGain(trackIndex: number): GainNode {
    let gain = this.trackGains.get(trackIndex);
    if (!gain) {
      const ctx = this.engine.getContext();
      gain = ctx.createGain();
      gain.gain.value = this.state.trackEffectiveGain(trackIndex);
      gain.connect(this.engine.getSynthBus());
      this.trackGains.set(trackIndex, gain);
    }
    return gain;
  }

  /**
   * @method trackVoice
   * @description Manages the set of currently active voices, enforcing the polyphony cap by stopping the oldest voice if the limit is reached.
   * @param {ActiveVoice} voice The voice instance to track.
   */
  private trackVoice(voice: ActiveVoice): void {
    // Enforce polyphony cap so rapid/overlapping notes never saturate the audio thread.
    if (this.activeVoices.size >= MAX_ACTIVE_VOICES) {
      const oldest = this.activeVoices.values().next().value;
      if (oldest) {
        this.activeVoices.delete(oldest);
        oldest.fadeOutAndStop(this.engine.getContext());
      }
    }
    this.activeVoices.add(voice);
  }

  /**
   * @method previewPreset
   * @description Previews a single synth preset sound immediately.
   * @param {SynthPreset} preset The preset to preview.
   */
  previewPreset(preset: SynthPreset) {
    const ctx = this.initAudio();
    const voice = triggerManagedVoice(
      ctx,
      this.engine.getSynthBus(),
      this.engine.getReverbBus(),
      this.engine.getDelayBus(),
      preset,
      ctx.currentTime + 0.01,
      {
        onEnded: (v) => this.activeVoices.delete(v),
      },
    );
    this.trackVoice(voice);
  }

  /**
   * @method previewPattern
   * @description Previews a compound multi-sound pattern by scheduling all notes in the pattern relative to a base time.
   * @param {SoundPatternPreset} pattern The pattern to preview.
   */
  previewPattern(pattern: SoundPatternPreset) {
    if (!pattern.notes.length) return;
    const ctx = this.initAudio();
    const baseTime = ctx.currentTime + 0.02;
    const prevFreqs: Record<number, number> = {};
    const sorted = [...pattern.notes].sort((a, b) => a.offsetTime - b.offsetTime);

    for (const entry of sorted) {
      const voice = triggerManagedVoice(
        ctx,
        this.engine.getSynthBus(),
        this.engine.getReverbBus(),
        this.engine.getDelayBus(),
        entry.note,
        baseTime + entry.offsetTime,
        {
          prevFrequency: prevFreqs[entry.trackOffset],
          onEnded: (v) => this.activeVoices.delete(v),
        },
      );
      prevFreqs[entry.trackOffset] = entry.note.frequency;
      this.trackVoice(voice);
    }
  }

  /**
   * @method playSequence
   * @description Starts the playback of the entire sequence, setting up the scheduling loop and playhead animation.
   * @param {(time: number) => void} onFrameUpdate Callback executed on every animation frame with the current song time.
   */
  playSequence(onFrameUpdate: (time: number) => void) {
    if (this.sequence().length === 0) return;
    const ctx = this.initAudio();

    if (this.isPlaying() && !this.isPaused()) return;

    this.frameCallback = onFrameUpdate;
    this.isPlaying.set(true);
    this.isPaused.set(false);
    this.lastFreqByTrack = {};

    const startOffset = this.playbackTime();
    // Anchor song time 0 to current hardware clock minus startOffset (plus 30ms safety lead).
    this.songOriginCtxTime = ctx.currentTime + 0.03 - startOffset;
    this.scheduledSongCursor = startOffset - 0.0001;

    // Schedule immediately (zero 100ms initial worker lag) and keep topping up every 25ms.
    this.scheduleWindow();
    if (this.schedulerTimerId !== null) clearInterval(this.schedulerTimerId);
    this.schedulerTimerId = setInterval(() => this.scheduleWindow(), SCHEDULER_INTERVAL_MS);

    this.animatePlayhead(onFrameUpdate);
  }

  /**
   * @method scheduleWindow
   * @description Schedules upcoming notes within a lookahead window based on the current playback time.
   * This function is called repeatedly by the scheduler timer.
   */
  private scheduleWindow(): void {
    if (!this.isPlaying() || this.isPaused()) return;
    const ctx = this.engine.getContext();
    const notes = this.sequence();
    const duration = this.totalDuration();
    if (!notes.length || duration <= 0) return;

    const horizonCtxTime = ctx.currentTime + LOOKAHEAD_SEC;
    let windowEndSongTime = horizonCtxTime - this.songOriginCtxTime;

    // Schedule all notes whose startTime falls in (scheduledSongCursor, windowEndSongTime].
    const schedulePass = (fromSongTime: number, toSongTime: number, originCtxTime: number) => {
      for (const note of notes) {
        if (note.startTime <= fromSongTime || note.startTime > toSongTime) continue;
        if (!this.state.isTrackAudible(note.trackIndex)) continue;

        const targetTime = originCtxTime + note.startTime;
        const trackGain = this.getTrackGain(note.trackIndex);
        const voice = triggerManagedVoice(
          ctx,
          trackGain,
          this.engine.getReverbBus(),
          this.engine.getDelayBus(),
          note,
          targetTime,
          {
            prevFrequency: this.lastFreqByTrack[note.trackIndex],
            gainScale: this.state.trackEffectiveGain(note.trackIndex),
            onEnded: (v) => this.activeVoices.delete(v),
          },
        );
        this.lastFreqByTrack[note.trackIndex] = note.frequency;
        this.trackVoice(voice);
      }
    };

    if (this.state.loop() && windowEndSongTime >= duration) {
      // Finish scheduling the tail of the current loop, then wrap cleanly onto the next loop.
      schedulePass(this.scheduledSongCursor, duration, this.songOriginCtxTime);
      this.songOriginCtxTime += duration;
      this.scheduledSongCursor = -0.0001;
      windowEndSongTime = horizonCtxTime - this.songOriginCtxTime;
      if (windowEndSongTime > 0) {
        schedulePass(this.scheduledSongCursor, windowEndSongTime, this.songOriginCtxTime);
        this.scheduledSongCursor = windowEndSongTime;
      }
      return;
    }

    schedulePass(this.scheduledSongCursor, windowEndSongTime, this.songOriginCtxTime);
    this.scheduledSongCursor = Math.max(this.scheduledSongCursor, windowEndSongTime);
  }

  /**
   * @method pauseSequence
   * @description Pauses playback, recording the current playback time.
   */
  pauseSequence() {
    if (!this.isPlaying() || this.isPaused()) return;

    const ctx = this.engine.getContext();
    const pos = Math.max(0, ctx.currentTime - this.songOriginCtxTime);
    this.playbackTime.set(pos);
    this.isPaused.set(true);
    this.cleanupActivePlayback();
  }

  /**
   * @method stopSequence
   * @description Stops playback, resets the playback time, and cleans up all active audio resources.
   */
  stopSequence() {
    this.isPlaying.set(false);
    this.isPaused.set(false);
    this.playbackTime.set(0);

    this.cleanupActivePlayback();
    this.frameCallback?.(0);
  }

  /**
   * @method seekTo
   * @description Jumps playback to a specific time, optionally resuming playback if it was previously active.
   * @param {number} time The target song time.
   * @param {(time: number) => void} onFrameUpdate Callback executed on every animation frame with the current song time.
   */
  seekTo(time: number, onFrameUpdate: (time: number) => void) {
    this.frameCallback = onFrameUpdate;
    const wasPlaying = this.isPlaying() && !this.isPaused();
    this.cleanupActivePlayback();
    this.playbackTime.set(Math.max(0, time));
    onFrameUpdate(this.playbackTime());

    if (wasPlaying) {
      this.isPlaying.set(false);
      this.isPaused.set(false);
      this.playSequence(onFrameUpdate);
    }
  }

  /**
   * @method rescaleForBpm
   * @description Adjusts the current playback position based on a BPM ratio change, re-anchoring the sequence if playing.
   * @param {number} ratio The scaling factor for the tempo.
   * @param {(time: number) => void} onFrameUpdate Callback executed on every animation frame with the current song time.
   */
  rescaleForBpm(ratio: number, onFrameUpdate: (time: number) => void): void {
    if (ratio === 1) return;
    const scaledPos = this.playbackTime() * ratio;
    if (this.isPlaying() && !this.isPaused()) {
      this.seekTo(scaledPos, onFrameUpdate);
    } else {
      this.playbackTime.set(Math.max(0, scaledPos));
      onFrameUpdate(this.playbackTime());
    }
  }

  /**
   * @method cleanupActivePlayback
   * @description Stops the scheduler timer, cancels the playhead animation, and stops all currently playing voices.
   */
  private cleanupActivePlayback() {
    if (this.schedulerTimerId !== null) {
      clearInterval(this.schedulerTimerId);
      this.schedulerTimerId = null;
    }
    if (this.playheadAnimationId !== null) {
      cancelAnimationFrame(this.playheadAnimationId);
      this.playheadAnimationId = null;
    }
    if (this.engine) {
      const ctx = this.engine.getContext();
      for (const voice of this.activeVoices) {
        voice.fadeOutAndStop(ctx);
      }
    }
    this.activeVoices.clear();
  }

  /**
   * @method animatePlayhead
   * @description Runs a requestAnimationFrame loop to update the visual playback time (playhead) based on the AudioContext time.
   * @param {(time: number) => void} onFrameUpdate Callback executed on every animation frame with the current song time.
   */
  private animatePlayhead(onFrameUpdate: (time: number) => void) {
    const update = () => {
      if (!this.isPlaying() || this.isPaused()) return;

      const ctx = this.engine.getContext();
      const endPos = this.totalDuration();
      let currentPos = ctx.currentTime - this.songOriginCtxTime;

      if (!this.state.loop() && currentPos >= endPos + 0.15) {
        this.stopSequence();
        return;
      }

      if (this.state.loop() && endPos > 0) {
        currentPos = ((currentPos % endPos) + endPos) % endPos;
      }

      this.playbackTime.set(Math.max(0, currentPos));
      onFrameUpdate(this.playbackTime());

      this.playheadAnimationId = requestAnimationFrame(update);
    };

    if (this.playheadAnimationId !== null) cancelAnimationFrame(this.playheadAnimationId);
    this.playheadAnimationId = requestAnimationFrame(update);
  }

  /**
   * @method renderWavBlob
   * @description Renders the entire audible sequence into an OfflineAudioContext and returns it as a WAV Blob.
   * @returns {Promise<Blob | null>} A promise that resolves to the WAV Blob, or null if rendering fails.
   */
  async renderWavBlob(): Promise<Blob | null> {
    const seq = this.sequence().filter((n) => this.state.isTrackAudible(n.trackIndex));
    if (seq.length === 0) return null;

    this.isExporting.set(true);
    this.lastFreqByTrack = {};

    try {
      const maxTime = this.totalDuration() + 2.5;
      const sampleRate = 44100;

      const offlineCtx = new OfflineAudioContext(
        2,
        Math.ceil(sampleRate * maxTime),
        sampleRate,
      );
      const offlineMaster = offlineCtx.createGain();
      offlineMaster.gain.value = this.state.masterVolume();

      const offlineCompressor = offlineCtx.createDynamicsCompressor();
      offlineCompressor.threshold.value = -12;
      offlineCompressor.knee.value = 30;
      offlineCompressor.ratio.value = 12;
      offlineCompressor.attack.value = 0.003;
      offlineCompressor.release.value = 0.25;

      offlineMaster.connect(offlineCompressor);
      offlineCompressor.connect(offlineCtx.destination);

      const offlineReverb = offlineCtx.createConvolver();
      offlineReverb.buffer = this.getReverbIR(offlineCtx);
      offlineReverb.connect(offlineMaster);

      const offlineDelay = offlineCtx.createDelay();
      offlineDelay.delayTime.value = 0.25;
      const offlineDelayFb = offlineCtx.createGain();
      offlineDelayFb.gain.value = 0.4;
      offlineDelay.connect(offlineDelayFb);
      offlineDelayFb.connect(offlineDelay);
      offlineDelay.connect(offlineMaster);

      const sortedSeq = seq
        .map((note) => ({ ...note }))
        .sort((a, b) => a.startTime - b.startTime);

      for (const note of sortedSeq) {
        triggerManagedVoice(
          offlineCtx,
          offlineMaster,
          offlineReverb,
          offlineDelay,
          note,
          note.startTime,
          {
            prevFrequency: this.lastFreqByTrack[note.trackIndex],
            gainScale: this.state.trackEffectiveGain(note.trackIndex),
          },
        );
        this.lastFreqByTrack[note.trackIndex] = note.frequency;
      }

      const renderedBuffer = await offlineCtx.startRendering();
      return this.audioBufferToWav(renderedBuffer);
    } catch (e) {
      console.error('Export failed', e);
      return null;
    } finally {
      this.isExporting.set(false);
    }
  }

  /**
   * @method exportWav
   * @description Triggers the rendering of the sequence to a WAV Blob and automatically downloads it.
   * @param {string} [fileName='SoundMixer_...wav'] The desired name for the exported file.
   */
  async exportWav(fileName = `SoundMixer_${Date.now()}.wav`) {
    const wavBlob = await this.renderWavBlob();
    if (!wavBlob) return;
    const url = URL.createObjectURL(wavBlob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  /**
   * @method getReverbIR
   * @description Generates a simple impulse response buffer for reverb effect.
   * @param {BaseAudioContext} ctx The AudioContext to use for sample rate reference.
   * @returns {AudioBuffer} The generated impulse response buffer.
   */
  private getReverbIR(ctx: BaseAudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 2.0;
    const impulse = ctx.createBuffer(2, length, sampleRate);
    const left = impulse.getChannelData(0);
    const right = impulse.getChannelData(1);
    for (let i = 0; i < length; i++) {
      const decayEnvelope = Math.pow(1 - i / length, 3);
      left[i] = (Math.random() * 2 - 1) * decayEnvelope;
      right[i] = (Math.random() * 2 - 1) * decayEnvelope;
    }
    return impulse;
  }

  /**
   * @method audioBufferToWav
   * @description Converts an AudioBuffer into a standard WAV Blob format.
   * @param {AudioBuffer} abuffer The buffer to convert.
   * @returns {Blob} The resulting WAV Blob.
   */
  private audioBufferToWav(abuffer: AudioBuffer): Blob {
    let numOfChan = abuffer.numberOfChannels,
      length = abuffer.length * numOfChan * 2 + 44,
      buffer = new ArrayBuffer(length),
      view = new DataView(buffer),
      channels = [],
      i,
      sample,
      offset = 0,
      pos = 0;

    const setUint16 = (data: number) => {
      view.setUint16(pos, data, true);
      pos += 2;
    };
    const setUint32 = (data: number) => {
      view.setUint32(pos, data, true);
      pos += 4;
    };

    setUint32(0x46464952);
    setUint32(length - 8);
    setUint32(0x45564157);
    setUint32(0x20746d66);
    setUint32(16);
    setUint16(1);
    setUint16(numOfChan);
    setUint32(abuffer.sampleRate);
    setUint32(abuffer.sampleRate * 2 * numOfChan);
    setUint16(numOfChan * 2);
    setUint16(16);
    setUint32(0x61746164);
    setUint32(length - pos - 4);

    for (i = 0; i < abuffer.numberOfChannels; i++)
      channels.push(abuffer.getChannelData(i));

    while (pos < length) {
      for (i = 0; i < numOfChan; i++) {
        sample = Math.max(-1, Math.min(1, channels[i][offset]));
        sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0;
        view.setInt16(pos, sample, true);
        pos += 2;
      }
      offset++;
    }
    return new Blob([buffer], { type: 'audio/wav' });
  }

  /**
   * @method loadDemoSong
   * @description Loads a pre-configured sequence based on a specified genre type, generating a full sequence that fits the target duration.
   * @param {string} type The genre identifier (e.g., 'techno', 'synthwave').
   * @param {SynthPreset[]} presets An array of available synth presets to use for the demo.
   * @param {number} [targetDuration=8.0] The desired total length of the generated song in seconds.
   */
  loadDemoSong(
    type: string,
    presets: SynthPreset[],
    targetDuration: number = 8.0,
  ) {
    this.stopSequence();

    if (isGameDemo(type)) {
      const song = buildGameDemoSong(type, presets);
      this.state.pushHistory();
      this.state.bpm.set(song.bpm);
      this.state.loop.set(true);
      this.state.selectedNoteIds.set(new Set());
      this.sequence.set(song.notes);
      return;
    }

    const fallback = presets[0];
    const kick = presets.find((p) => p.name === 'Deep Kick') ?? fallback;
    const snare = presets.find((p) => p.name.includes('Snare')) ?? fallback;
    const bass = presets.find((p) => p.name.includes('Bass')) ?? fallback;
    const pluck = presets.find((p) => p.name === 'Pluck Synth') ?? fallback;
    const laser = presets.find((p) => p.name === 'Laser FX') ?? fallback;
    const pad = presets.find((p) => p.name === 'Pad Chord') ?? fallback;
    if (!fallback) return;

    const baseSequence: Omit<SynthNote, 'id'>[] = [];

    if (type === 'techno') {
      for (let i = 0; i < 16; i++) {
        baseSequence.push({
          ...bass,
          startTime: i * 0.5 + 0.25,
          duration: 0.2,
          trackIndex: 4,
        });
      }
      for (let i = 0; i < 16; i += 2) {
        baseSequence.push({
          ...bass,
          startTime: i * 0.5,
          duration: 0.15,
          trackIndex: 3,
        });
      }
      for (let i = 0; i < 16; i++) {
        if (i % 4 !== 0) {
          baseSequence.push({
            ...pluck,
            startTime: i * 0.5 + 0.125,
            duration: 0.1,
            trackIndex: 2,
          });
        }
      }
      [1.75, 3.75, 5.75, 7.75].forEach((t) => {
        baseSequence.push({
          ...pluck,
          startTime: t,
          duration: 0.15,
          trackIndex: 1,
          delayMix: 0.5,
        });
      });
      for (let i = 0; i < 8; i++) {
        baseSequence.push({
          ...snare,
          startTime: i * 1.0 + 0.5,
          trackIndex: 0,
        });
      }
    } else if (type === 'synthwave') {
      for (let i = 0; i < 32; i++) {
        baseSequence.push({
          ...bass,
          startTime: i * 0.25,
          duration: 0.12,
          trackIndex: 4,
          distortionMix: 0.2,
        });
      }
      [0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5].forEach((t) => {
        baseSequence.push({
          ...bass,
          startTime: t + 0.125,
          duration: 0.1,
          trackIndex: 3,
        });
      });
      for (let bar = 0; bar < 4; bar++) {
        baseSequence.push({
          ...pad,
          startTime: bar * 2.0,
          duration: 1.8,
          trackIndex: 2,
          chorusMix: 0.6,
        });
      }
      for (let i = 0; i < 32; i += 2) {
        baseSequence.push({
          ...pluck,
          startTime: i * 0.25 + 0.125,
          duration: 0.1,
          trackIndex: 1,
          delayMix: 0.4,
        });
      }
      [1.875, 3.875, 5.875, 7.875].forEach((t, idx) => {
        baseSequence.push({
          ...laser,
          startTime: t,
          trackIndex: 0,
          pan: idx % 2 === 0 ? -0.5 : 0.5,
        });
      });
    } else if (type === 'ambient') {
      baseSequence.push({
        ...pad,
        startTime: 0.0,
        duration: 3.5,
        trackIndex: 4,
        reverbMix: 0.9,
      });
      baseSequence.push({
        ...pad,
        startTime: 4.0,
        duration: 3.5,
        trackIndex: 4,
        reverbMix: 0.9,
        pan: -0.3,
      });
      baseSequence.push({
        ...pad,
        startTime: 2.0,
        duration: 4.0,
        trackIndex: 3,
        reverbMix: 0.8,
        pan: 0.3,
      });
      [0.5, 2.5, 4.5, 6.5].forEach((t) => {
        baseSequence.push({
          ...pad,
          startTime: t,
          duration: 1.2,
          trackIndex: 2,
          chorusMix: 0.5,
        });
      });
      [1.0, 1.75, 3.25, 5.0, 5.75, 7.25].forEach((t, idx) => {
        baseSequence.push({
          ...pluck,
          startTime: t,
          duration: 0.4,
          trackIndex: 1,
          delayMix: 0.7,
          reverbMix: 0.8,
          pan: idx % 2 === 0 ? -0.6 : 0.6,
        });
      });
      [0.0, 3.0, 4.0, 7.0].forEach((t) => {
        baseSequence.push({
          ...kick,
          startTime: t,
          duration: 0.4,
          trackIndex: 0,
          cutoff: 400,
        });
      });
    } else if (type === 'house') {
      for (let i = 0; i < 16; i += 2) {
        baseSequence.push({
          ...kick,
          startTime: i * 0.5,
          duration: 0.3,
          trackIndex: 4,
        });
      }
      [0.25, 0.75, 1.25, 2.25, 2.75, 3.25, 4.25, 5.25, 6.25, 6.75].forEach(
        (t) => {
          baseSequence.push({
            ...bass,
            startTime: t,
            duration: 0.15,
            trackIndex: 3,
            chorusMix: 0.3,
          });
        },
      );
      [0.75, 1.75, 2.75, 3.75, 4.75, 5.75, 6.75, 7.75].forEach((t) => {
        baseSequence.push({
          ...pluck,
          startTime: t,
          duration: 0.2,
          trackIndex: 2,
          reverbMix: 0.4,
        });
      });
      for (let bar = 0; bar < 4; bar++) {
        baseSequence.push({
          ...pad,
          startTime: bar * 2.0 + 0.5,
          duration: 1.0,
          trackIndex: 1,
          chorusMix: 0.5,
        });
      }
      for (let i = 0; i < 16; i++) {
        if (i % 2 !== 0)
          baseSequence.push({
            ...snare,
            startTime: i * 0.5,
            duration: 0.08,
            trackIndex: 0,
            pan: 0.2,
          });
      }
    } else if (type === 'trance') {
      for (let i = 0; i < 16; i++) {
        baseSequence.push({
          ...bass,
          startTime: i * 0.5,
          duration: 0.4,
          trackIndex: 4,
        });
      }
      for (let i = 0; i < 16; i++) {
        const base = i * 0.5;
        baseSequence.push({
          ...bass,
          startTime: base + 0.125,
          duration: 0.1,
          trackIndex: 3,
        });
        baseSequence.push({
          ...bass,
          startTime: base + 0.25,
          duration: 0.1,
          trackIndex: 3,
        });
        baseSequence.push({
          ...bass,
          startTime: base + 0.375,
          duration: 0.1,
          trackIndex: 3,
        });
      }
      for (let bar = 0; bar < 2; bar++) {
        baseSequence.push({
          ...pad,
          startTime: bar * 4.0,
          duration: 3.8,
          trackIndex: 2,
          reverbMix: 0.8,
        });
      }
      for (let i = 0; i < 16; i++) {
        baseSequence.push({
          ...pluck,
          startTime: i * 0.5,
          duration: 0.15,
          trackIndex: 1,
          delayMix: 0.6,
        });
      }
      [3.5, 3.75, 7.5, 7.75].forEach((t) => {
        baseSequence.push({
          ...snare,
          startTime: t,
          duration: 0.2,
          trackIndex: 0,
          reverbMix: 0.5,
        });
      });
    } else if (type === 'dnb') {
      [0.0, 1.5, 2.75, 4.0, 5.5, 6.75].forEach((t) => {
        baseSequence.push({
          ...bass,
          startTime: t,
          duration: 0.8,
          trackIndex: 4,
          distortionMix: 0.3,
          glideTime: 0.15,
        });
      });
      [0.75, 1.25, 2.25, 3.5, 4.75, 5.25, 6.25, 7.5].forEach((t) => {
        baseSequence.push({
          ...bass,
          startTime: t,
          duration: 0.15,
          trackIndex: 3,
        });
      });
      for (let bar = 0; bar < 2; bar++) {
        baseSequence.push({
          ...pad,
          startTime: bar * 4.0,
          duration: 3.5,
          trackIndex: 2,
          reverbMix: 0.6,
        });
      }
      for (let i = 0; i < 32; i++) {
        if (i % 3 === 0 || i % 7 === 0) {
          baseSequence.push({
            ...pluck,
            startTime: i * 0.25,
            duration: 0.1,
            trackIndex: 1,
            delayMix: 0.4,
          });
        }
      }
      [0.0, 0.75, 2.0, 2.5, 4.0, 4.75, 6.0, 6.5].forEach((t) =>
        baseSequence.push({ ...kick, startTime: t, trackIndex: 0 }),
      );
      [0.5, 1.5, 2.25, 3.5, 4.5, 5.5, 6.25, 7.5].forEach((t) =>
        baseSequence.push({ ...snare, startTime: t, trackIndex: 0 }),
      );
    } else if (type === 'lofi') {
      [0.0, 1.0, 2.0, 3.5, 4.0, 5.0, 6.0, 7.5].forEach((t) => {
        baseSequence.push({
          ...bass,
          startTime: t,
          duration: 0.4,
          trackIndex: 4,
          cutoff: 400,
        });
      });
      [0.5, 1.5, 2.5, 4.5, 5.5, 6.5].forEach((t) => {
        baseSequence.push({
          ...bass,
          startTime: t + 0.25,
          duration: 0.2,
          trackIndex: 3,
        });
      });
      for (let bar = 0; bar < 4; bar++) {
        baseSequence.push({
          ...pad,
          startTime: bar * 2.0,
          duration: 1.6,
          trackIndex: 2,
          chorusMix: 0.5,
          reverbMix: 0.6,
        });
      }
      [0.5, 1.25, 2.5, 3.0, 4.5, 5.25, 6.5, 7.0].forEach((t, i) => {
        baseSequence.push({
          ...pluck,
          startTime: t,
          duration: 0.3,
          trackIndex: 1,
          chorusMix: 0.4,
          pan: i % 2 === 0 ? -0.2 : 0.2,
        });
      });
      [0.0, 1.2, 2.0, 3.2, 4.0, 5.2, 6.0, 7.2].forEach((t) =>
        baseSequence.push({ ...kick, startTime: t, trackIndex: 0 }),
      );
      [1.0, 3.0, 5.0, 7.0].forEach((t) =>
        baseSequence.push({
          ...snare,
          startTime: t,
          trackIndex: 0,
          cutoff: 2000,
        }),
      );
    } else if (type === 'synthpop') {
      for (let i = 0; i < 16; i++) {
        baseSequence.push({
          ...bass,
          startTime: i * 0.5,
          duration: 0.25,
          trackIndex: 4,
          distortionMix: 0.15,
        });
      }
      for (let i = 0; i < 16; i++) {
        baseSequence.push({
          ...bass,
          startTime: i * 0.5 + 0.25,
          duration: 0.2,
          trackIndex: 3,
        });
      }
      for (let bar = 0; bar < 2; bar++) {
        baseSequence.push({
          ...pad,
          startTime: bar * 4.0,
          duration: 3.75,
          trackIndex: 2,
          chorusMix: 0.7,
        });
      }
      [0.0, 0.75, 1.5, 2.0, 2.5, 3.25, 4.0, 4.75, 5.5, 6.0, 6.5, 7.25].forEach(
        (t) => {
          baseSequence.push({
            ...pluck,
            startTime: t,
            duration: 0.22,
            trackIndex: 1,
            delayMix: 0.3,
          });
        },
      );
      for (let i = 0; i < 16; i++) {
        if (i % 2 === 0)
          baseSequence.push({ ...kick, startTime: i * 0.5, trackIndex: 0 });
        if (i % 4 === 2)
          baseSequence.push({
            ...snare,
            startTime: i * 0.5,
            trackIndex: 0,
            reverbMix: 0.4,
          });
      }
    }

    // Replicate the base 8-beat sequence to fill the requested target duration
    const PATTERN_LENGTH = 8.0;
    const fullSequence: SynthNote[] = [];
    const loopsRequired = Math.ceil(targetDuration / PATTERN_LENGTH);
    let idCounter = 0;

    for (let loop = 0; loop < loopsRequired; loop++) {
      const timeOffset = loop * PATTERN_LENGTH;

      for (const note of baseSequence) {
        const newStartTime = note.startTime! + timeOffset;

        if (newStartTime >= targetDuration) continue;

        fullSequence.push({
          ...(note as SynthNote),
          id: `demo-${idCounter++}`,
          startTime: newStartTime,
        });
      }
    }

    const fineTunedSequence = applyMusicalTuning(type, fullSequence);

    this.state.pushHistory();
    this.state.bpm.set(120);
    this.state.selectedNoteIds.set(new Set());
    this.sequence.set(fineTunedSequence);
  }
}