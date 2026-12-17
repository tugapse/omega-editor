import { Injectable } from '@angular/core';
import {
  AudioEngine,
  AudioCache,
  SequencerClock,
  VoiceFactory,
  ClockConfig,
} from 'omega-game-engine';

/**
 * @description Manages all audio-related services for the application, including the audio engine,
 * caching, sequencing clock, and voice synthesis factory.
 * @template T
 * @extends {Injectable}
 */
@Injectable({
  providedIn: 'root',
})
export class AudioService {
  /**
   * @private
   * @description Configuration settings for the sequencer clock, defining tempo and timing parameters.
   * @type {ClockConfig}
   */
  private clockConfig: ClockConfig = {
    bpm: 120,
    ticksPerBeat: 4,
    lookaheadMs: 500.0,
    overlapMs: 100.0,
  };
  /**
   * @public
   * @description The core audio engine instance, responsible for managing the Web Audio API context.
   * @type {AudioEngine}
   */
  public readonly engine = new AudioEngine();

  /**
   * @public
   * @description Cache instance used for storing and retrieving audio samples.
   * @type {AudioCache}
   */
  public readonly cache = new AudioCache(this.engine.getContext());
  /**
   * @public
   * @description The sequencer clock instance, managing timing and synchronization for musical events.
   * @type {SequencerClock}
   */
  public readonly clock = new SequencerClock(
    this.engine.getContext(),
    this.clockConfig,
  );
  /**
   * @public
   * @description The factory responsible for creating and managing individual synthesized voices.
   * @type {VoiceFactory}
   */
  public readonly factory = new VoiceFactory(
    this.engine.getContext(),
    this.cache,
    this.engine.getSynthBus(),
    this.engine.getReverbBus(),
    this.engine.getDelayBus(),
  );

  /**
   * Resumes the suspended audio context, typically required after a user gesture to comply with browser policies.
   * @returns {void}
   */
  public init(): void {
    this.engine.initialize();
  }

  // --- Backwards Compatibility Getters ---

  /**
   * @public
   * @description Retrieves the underlying Web Audio API AudioContext instance.
   * @returns {AudioContext} The audio context.
   */
  public getAudioContext(): AudioContext {
    return this.engine.getContext();
  }

  /**
   * @public
   * @description Retrieves the AnalyserNode for audio visualization purposes.
   * @returns {AnalyserNode} The audio analyser node.
   */
  public getAnalyserNode(): AnalyserNode {
    return this.engine.getAnalyser();
  }

  /**
   * @public
   * @description Retrieves the master gain node, often used for overall volume control.
   * @returns {GainNode} The master gain node.
   */
  public getMasterGainNode(): GainNode {
    return this.engine.getSynthBus();
  }
}