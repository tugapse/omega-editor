import { Injectable, inject, signal, effect } from '@angular/core';
import { SoundPatternPreset, SynthNote, SynthPreset } from '@editor/models/synth.types';
import { AudioService } from '@editor/services/audio.service';
import {
  AudioEngine,
  AudioCache,
  SequencerClock,
  VoiceFactory,
} from 'omega-game-engine';
import { SoundMixerStateService } from './sound-mixer-state.service';
import { applyMusicalTuning, buildGameDemoSong, isGameDemo } from './game-demo-songs';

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

  private playStartTime = 0;
  private activeNodes: any[] = [];
  private playheadAnimationId: number | null = null;
  private lastFreqByTrack: Record<number, number> = {};
  private frameCallback: ((time: number) => void) | null = null;
  private trackBuses = new Map<number, { gain: GainNode; factory: VoiceFactory }>();

  private engine!: AudioEngine;
  private cache!: AudioCache;
  private clock!: SequencerClock;
  private factory!: VoiceFactory;

  constructor() {
    // Keep live track gains and master gain synchronized while audio is running.
    effect(() => {
      const tracks = this.state.tracks();
      const master = this.state.masterVolume();
      if (!this.engine) return;
      const now = this.engine.getContext().currentTime;
      this.engine.getSynthBus().gain.setTargetAtTime(master, now, 0.015);
      tracks.forEach((_, idx) => {
        const bus = this.trackBuses.get(idx);
        if (bus) {
          bus.gain.gain.setTargetAtTime(this.state.trackEffectiveGain(idx), now, 0.015);
        }
      });
    });
  }

  private initAudio() {
    this.audioService.init();
    this.engine = this.audioService.engine;
    this.cache = this.audioService.cache;
    this.clock = this.audioService.clock;
    this.factory = this.audioService.factory;
    this.engine.getSynthBus().gain.value = this.state.masterVolume();
  }

  private getTrackFactory(trackIndex: number): VoiceFactory {
    let bus = this.trackBuses.get(trackIndex);
    if (!bus) {
      const ctx = this.engine.getContext();
      const gain = ctx.createGain();
      gain.gain.value = this.state.trackEffectiveGain(trackIndex);
      gain.connect(this.engine.getSynthBus());
      const factory = new VoiceFactory(
        ctx,
        this.cache,
        gain,
        this.engine.getReverbBus(),
        this.engine.getDelayBus(),
      );
      bus = { gain, factory };
      this.trackBuses.set(trackIndex, bus);
    } else {
      bus.gain.gain.value = this.state.trackEffectiveGain(trackIndex);
    }
    return bus.factory;
  }

  previewPreset(preset: SynthPreset) {
    this.initAudio();
    this.lastFreqByTrack = {};

    const now = this.engine.getContext().currentTime;
    let node: any;

    if (preset.waveform === 'noise') {
      node = this.factory.triggerNoiseVoice(
        { ...preset, duration: preset.duration },
        now + 0.005,
      );
    } else {
      node = this.factory.triggerSynthVoice(
        preset.waveform as OscillatorType,
        { ...preset, duration: preset.duration },
        now + 0.05,
      );
    }

    this.activeNodes.push(node);
    node.onended = () => {
      try {
        node.disconnect();
      } catch (e) {}
      this.activeNodes = this.activeNodes.filter((n) => n !== node);
    };
  }

  /** Previews a compound multi-sound pattern at its relative offsets. */
  previewPattern(pattern: SoundPatternPreset) {
    if (!pattern.notes.length) return;
    this.initAudio();
    const baseTime = this.engine.getContext().currentTime + 0.03;
    const prevFreqs: Record<number, number> = {};
    const sorted = [...pattern.notes].sort((a, b) => a.offsetTime - b.offsetTime);

    for (const entry of sorted) {
      const startAt = baseTime + entry.offsetTime;
      const note = entry.note;
      const node =
        note.waveform === 'noise'
          ? this.factory.triggerNoiseVoice(note, startAt)
          : this.factory.triggerSynthVoice(
              note.waveform as OscillatorType,
              note,
              startAt,
              prevFreqs[entry.trackOffset],
            );
      prevFreqs[entry.trackOffset] = note.frequency;
      this.activeNodes.push(node);
      node.onended = () => {
        try {
          node.disconnect();
        } catch (e) {}
        this.activeNodes = this.activeNodes.filter((n) => n !== node);
      };
    }
  }

  playSequence(onFrameUpdate: (time: number) => void) {
    if (this.sequence().length === 0) return;
    this.initAudio();

    if (this.isPlaying() && !this.isPaused()) return;

    this.frameCallback = onFrameUpdate;
    this.isPlaying.set(true);
    this.isPaused.set(false);
    this.lastFreqByTrack = {};

    const ctx = this.engine.getContext();
    const globalStartTime = ctx.currentTime + 0.05;
    this.playStartTime = globalStartTime;

    const stepResolution = 4;
    const bpm = this.state.bpm();
    this.clock.setBpm(bpm);

    const stepDuration = 60.0 / bpm / stepResolution;
    const startingStep = Math.round(this.playbackTime() / stepDuration);

    const notesByStep = new Map<number, SynthNote[]>();
    this.sequence().forEach((note) => {
      const noteStep = Math.round(note.startTime / stepDuration);
      if (!notesByStep.has(noteStep)) notesByStep.set(noteStep, []);
      notesByStep.get(noteStep)!.push(note);
    });

    this.clock.start((tick, schedulerTime) => {
      const activeTick = startingStep + tick;
      const stepNotes = notesByStep.get(activeTick) || [];

      stepNotes.forEach((note) => {
        if (!this.state.isTrackAudible(note.trackIndex)) return;
        const trackFactory = this.getTrackFactory(note.trackIndex);
        const prevFreq = this.lastFreqByTrack[note.trackIndex];
        let node: any;

        if (note.waveform === 'noise') {
          node = trackFactory.triggerNoiseVoice(note, schedulerTime);
        } else {
          node = trackFactory.triggerSynthVoice(
            note.waveform as OscillatorType,
            note,
            schedulerTime,
            prevFreq,
          );
        }

        this.lastFreqByTrack[note.trackIndex] = note.frequency;
        this.activeNodes.push(node);

        node.onended = () => {
          try {
            node.disconnect();
          } catch (e) {}
          this.activeNodes = this.activeNodes.filter((n) => n !== node);
        };
      });
    });

    this.animatePlayhead(globalStartTime, onFrameUpdate);
  }

  pauseSequence() {
    if (!this.isPlaying() || this.isPaused()) return;

    this.isPaused.set(true);
    const elapsed = this.engine.getContext().currentTime - this.playStartTime;
    this.playbackTime.update((t) => t + Math.max(0, elapsed));

    this.cleanupActivePlayback();
  }

  stopSequence() {
    this.isPlaying.set(false);
    this.isPaused.set(false);
    this.playbackTime.set(0);

    this.cleanupActivePlayback();
    this.frameCallback?.(0);
  }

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

  private cleanupActivePlayback() {
    if (this.clock) this.clock.stop();
    this.activeNodes.forEach((node) => {
      try {
        node.stop();
      } catch (e) {}
    });
    this.activeNodes = [];
    if (this.playheadAnimationId)
      cancelAnimationFrame(this.playheadAnimationId);
  }

  private animatePlayhead(
    startTime: number,
    onFrameUpdate: (time: number) => void,
  ) {
    const baseOffset = this.playbackTime();

    const update = () => {
      if (!this.isPlaying() || this.isPaused()) return;

      const elapsed = this.engine.getContext().currentTime - startTime;
      const currentPos = baseOffset + elapsed;
      const endPos = this.totalDuration();

      if (currentPos >= endPos + 0.15) {
        if (this.state.loop() && endPos > 0) {
          this.cleanupActivePlayback();
          this.isPlaying.set(false);
          this.playbackTime.set(0);
          onFrameUpdate(0);
          this.playSequence(onFrameUpdate);
          return;
        }
        this.stopSequence();
        return;
      }

      this.playbackTime.set(Math.max(0, currentPos));
      onFrameUpdate(this.playbackTime());

      this.playheadAnimationId = requestAnimationFrame(update);
    };

    if (this.playheadAnimationId)
      cancelAnimationFrame(this.playheadAnimationId);
    this.playheadAnimationId = requestAnimationFrame(update);
  }

  /** Renders the audible sequence (respecting mute/solo/track volume) into a WAV Blob. */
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

      const offlineCache = new AudioCache(offlineCtx as any);
      const trackFactories = new Map<number, VoiceFactory>();
      const getOfflineFactory = (trackIdx: number): VoiceFactory => {
        let f = trackFactories.get(trackIdx);
        if (!f) {
          const g = offlineCtx.createGain();
          g.gain.value = this.state.trackEffectiveGain(trackIdx);
          g.connect(offlineMaster);
          f = new VoiceFactory(offlineCtx as any, offlineCache, g, offlineReverb, offlineDelay);
          trackFactories.set(trackIdx, f);
        }
        return f;
      };

      const sortedSeq = seq
        .map((note) => ({ ...note }))
        .sort((a, b) => a.startTime - b.startTime);

      sortedSeq.forEach((note) => {
        const f = getOfflineFactory(note.trackIndex);
        const prevFreq = this.lastFreqByTrack[note.trackIndex];
        if (note.waveform === 'noise') {
          f.triggerNoiseVoice(note, note.startTime);
        } else {
          f.triggerSynthVoice(
            note.waveform as OscillatorType,
            note,
            note.startTime,
            prevFreq,
          );
        }
        this.lastFreqByTrack[note.trackIndex] = note.frequency;
      });

      const renderedBuffer = await offlineCtx.startRendering();
      return this.audioBufferToWav(renderedBuffer);
    } catch (e) {
      console.error('Export failed', e);
      return null;
    } finally {
      this.isExporting.set(false);
    }
  }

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

  private audioBufferToWav(abuffer: AudioBuffer) {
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
