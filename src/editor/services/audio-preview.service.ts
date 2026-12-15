import { Injectable, signal } from '@angular/core';
import { AudioFilter, AudioEngine, ClipLibrary, FilterChain } from 'omega-game-engine';

/** What shapes a preview besides its file; read while it plays, so edits are heard at once. */
export interface PreviewShape {
  volume?: number;
  pitch?: number;
  loop?: boolean;
  filters?: AudioFilter[];
}

/** How often edits reach the sound, in milliseconds. */
const FOLLOW = 50;

interface Playing {
  key: string;
  source: AudioBufferSourceNode;
  volume: GainNode;
  chain: FilterChain;
  timer: ReturnType<typeof setInterval>;
}

/**
 * Lets an audio file be heard in the editor without Play: one at a time, the
 * same in both ears, with the filters of the emitter it belongs to. It has an
 * audio output of its own, so the game and the Sound Mixer do not notice.
 */
@Injectable({ providedIn: 'root' })
export class AudioPreviewService {
  /** The key of what is being heard (or loading), or null. */
  readonly playing = signal<string | null>(null);

  private engine: AudioEngine | null = null;
  private readonly clips = new ClipLibrary();
  private current: Playing | null = null;

  /**
   * Plays a file, or stops it when it is the one being heard.
   * @param uri The audio file.
   * @param shape Its volume, pitch and filters.
   * @param key What `playing` says meanwhile, when the file alone does not tell who asked.
   * @returns False when the file cannot be played.
   */
  async toggle(uri: string, shape: PreviewShape = {}, key = uri): Promise<boolean> {
    const same = this.playing() === key;
    this.stop();
    if (same) return true;
    this.playing.set(key);
    // From inside the click, or the browser keeps it silent.
    this.engine ??= new AudioEngine({ masterVolume: 1, compressor: { threshold: -6, knee: 6, ratio: 12 } });
    void this.engine.resume();
    // Read again each time: the file may have been replaced since.
    this.clips.clear();
    const clip = await this.clips.get(uri);
    if (this.playing() !== key) return true;
    if (!clip) {
      this.playing.set(null);
      return false;
    }
    this.start(clip, shape, key);
    return true;
  }

  /** Stops what is being heard. */
  stop(): void {
    this.playing.set(null);
    const playing = this.current;
    this.current = null;
    if (!playing) return;
    clearInterval(playing.timer);
    playing.source.onended = null;
    playing.source.stop();
    playing.volume.disconnect();
    playing.chain.dispose();
  }

  private start(clip: AudioBuffer, shape: PreviewShape, key: string): void {
    const ctx = this.engine!.getContext();
    const source = ctx.createBufferSource();
    const volume = ctx.createGain();
    const chain = new FilterChain(ctx);
    source.buffer = clip;
    source.connect(volume);
    volume.connect(chain.input);
    chain.output.connect(this.engine!.getSfxBus());
    const follow = () => {
      volume.gain.value = Math.min(2, Math.max(0, shape.volume ?? 1));
      source.playbackRate.value = Math.min(8, Math.max(0.05, shape.pitch ?? 1));
      source.loop = !!shape.loop;
      chain.sync(shape.filters ?? []);
    };
    follow();
    const playing: Playing = { key, source, volume, chain, timer: setInterval(follow, FOLLOW) };
    this.current = playing;
    source.onended = () => {
      // The echoes of the last filters are part of the sound.
      setTimeout(() => {
        if (this.current === playing) this.stop();
      }, chain.tail * 1000 + 50);
    };
    source.start();
  }
}
