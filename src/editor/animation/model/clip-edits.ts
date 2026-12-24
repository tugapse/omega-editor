import { AnimationClipData, AnimationKey, AnimationTrack, KeyEase, SceneEntity, TrackBinding, TrackPlayer, TrackSampler, TrackValue } from 'omega-game-engine';

/** What a track animates: a path of names, a component and a property; a bone's rotation also says how it turns. */
export type TrackTarget = Pick<AnimationTrack, 'path' | 'component' | 'property' | 'turn'>;

/** One key of a clip: its track (TrackPlayer.keyOf) and its time. */
export interface KeyRef {
  track: string;
  time: number;
}

/** Keys taken with copy: their times count from the first one. */
export type CopiedKeys = { target: TrackTarget; keys: AnimationKey[] }[];

/** Times closer than this are the same key's. */
const SAME = 1e-4;

/** Changes to a clip. Pure: each returns the clip as it becomes, or the same one when nothing changes. */
export class ClipEdits {
  /** A time on the clip's nearest frame, never before the start. */
  static snap(clip: AnimationClipData, time: number): number {
    return Math.max(0, ClipEdits.round(Math.round(time * clip.fps) / clip.fps));
  }

  static keyOf(target: TrackTarget): string {
    return TrackPlayer.keyOf(target);
  }

  /** The entity a track is of; null when there is none. */
  static entityOf(root: SceneEntity, track: TrackTarget): SceneEntity | null {
    return TrackBinding.entityAt(root, track.path);
  }

  static track(clip: AnimationClipData, key: string): AnimationTrack | undefined {
    return clip.tracks.find((t) => TrackPlayer.keyOf(t) === key);
  }

  static keyAt(track: AnimationTrack | undefined, time: number): AnimationKey | undefined {
    return track?.keys.find((k) => Math.abs(k.time - time) < SAME);
  }

  /** Puts a key at a time, over the one that is there. The track is made when it is the first. */
  static setKey(clip: AnimationClipData, target: TrackTarget, time: number, value: TrackValue, ease?: KeyEase): AnimationClipData {
    const key = TrackPlayer.keyOf(target), track = ClipEdits.track(clip, key);
    // A new key goes on as the one before it.
    const before = track?.keys.length ? track.keys[TrackSampler.keyAt(track, time)] : undefined;
    const kept = ClipEdits.keyAt(track, time);
    const next: AnimationKey = { time: ClipEdits.round(time), value, ease: ease ?? kept?.ease ?? before?.ease ?? ClipEdits.defaultEase(target, value) };
    const keys = ClipEdits.sorted([...(track?.keys.filter((k) => k !== kept) ?? []), next]);
    const { path, component, property, turn } = target;
    const tracks = track ? clip.tracks.map((t) => (t === track ? { ...t, keys } : t)) : [...clip.tracks, { path: [...path], component, property, ...(turn ? { turn } : {}), keys }];
    return ClipEdits.fit({ ...clip, tracks });
  }

  /** Frames and switches change at once; the rest moves softly. */
  static defaultEase(target: TrackTarget, value: TrackValue): KeyEase {
    return typeof value === 'boolean' || typeof value === 'string' || target.property === 'frame' ? 'step' : 'smooth';
  }

  static removeTrack(clip: AnimationClipData, key: string): AnimationClipData {
    const tracks = clip.tracks.filter((t) => TrackPlayer.keyOf(t) !== key);
    return tracks.length === clip.tracks.length ? clip : { ...clip, tracks };
  }

  /** Takes keys out; a track left without any goes too. */
  static removeKeys(clip: AnimationClipData, refs: readonly KeyRef[]): AnimationClipData {
    if (!refs.length) return clip;
    const tracks = clip.tracks.map((t) => ({ ...t, keys: t.keys.filter((k) => !ClipEdits.has(refs, TrackPlayer.keyOf(t), k.time)) }));
    return { ...clip, tracks: tracks.filter((t) => t.keys.length) };
  }

  /**
   * Moves keys together. The first stops at the clip's start; a key that lands on another takes its place.
   * @returns The clip, and the keys where they are now.
   */
  static moveKeys(clip: AnimationClipData, refs: readonly KeyRef[], by: number): { clip: AnimationClipData; refs: KeyRef[] } {
    if (!refs.length) return { clip, refs: [] };
    const shift = Math.max(by, -Math.min(...refs.map((r) => r.time)));
    if (Math.abs(shift) < SAME) return { clip, refs: [...refs] };
    const to = (time: number) => ClipEdits.snap(clip, time + shift);
    const tracks = clip.tracks.map((t) => {
      const key = TrackPlayer.keyOf(t);
      const moving = t.keys.filter((k) => ClipEdits.has(refs, key, k.time)).map((k) => ({ ...k, time: to(k.time) }));
      if (!moving.length) return t;
      const still = t.keys.filter((k) => !ClipEdits.has(refs, key, k.time) && !moving.some((m) => Math.abs(m.time - k.time) < SAME));
      return { ...t, keys: ClipEdits.sorted([...still, ...moving]) };
    });
    return { clip: ClipEdits.fit({ ...clip, tracks }), refs: refs.map((r) => ({ track: r.track, time: to(r.time) })) };
  }

  static setEase(clip: AnimationClipData, refs: readonly KeyRef[], ease: KeyEase): AnimationClipData {
    return {
      ...clip,
      tracks: clip.tracks.map((t) => ({ ...t, keys: t.keys.map((k) => (ClipEdits.has(refs, TrackPlayer.keyOf(t), k.time) ? { ...k, ease } : k)) })),
    };
  }

  static copy(clip: AnimationClipData, refs: readonly KeyRef[]): CopiedKeys {
    if (!refs.length) return [];
    const start = Math.min(...refs.map((r) => r.time));
    return clip.tracks
      .map(({ keys, ...target }) => ({ target, keys }))
      .map((t) => ({ ...t, keys: t.keys.filter((k) => ClipEdits.has(refs, TrackPlayer.keyOf(t.target), k.time)).map((k) => ({ ...k, time: ClipEdits.round(k.time - start) })) }))
      .filter((t) => t.keys.length);
  }

  /** Puts copied keys from a time on. */
  static paste(clip: AnimationClipData, copied: CopiedKeys, time: number): { clip: AnimationClipData; refs: KeyRef[] } {
    const refs: KeyRef[] = [];
    let next = clip;
    for (const { target, keys } of copied)
      for (const key of keys) {
        const at = ClipEdits.snap(clip, time + key.time);
        next = ClipEdits.setKey(next, target, at, key.value, key.ease);
        refs.push({ track: TrackPlayer.keyOf(target), time: at });
      }
    return { clip: next, refs };
  }

  /** How long the clip is: never shorter than its last key. */
  static setDuration(clip: AnimationClipData, seconds: number): AnimationClipData {
    if (!(seconds > 0)) return clip;
    return ClipEdits.fit({ ...clip, duration: ClipEdits.round(seconds) });
  }

  static setFps(clip: AnimationClipData, fps: number): AnimationClipData {
    return fps >= 1 && fps <= 240 ? { ...clip, fps: Math.round(fps) } : clip;
  }

  /** Every time with a key, in order, each once. */
  static keyTimes(clip: AnimationClipData): number[] {
    const times = clip.tracks.flatMap((t) => t.keys.map((k) => k.time)).sort((a, b) => a - b);
    return times.filter((t, i) => !i || t - times[i - 1] >= SAME);
  }

  static has(refs: readonly KeyRef[], track: string, time: number): boolean {
    return refs.some((r) => r.track === track && Math.abs(r.time - time) < SAME);
  }

  /** The refs whose key is still in the clip. */
  static existing(clip: AnimationClipData, refs: readonly KeyRef[]): KeyRef[] {
    return refs.filter((r) => ClipEdits.keyAt(ClipEdits.track(clip, r.track), r.time));
  }

  private static fit(clip: AnimationClipData): AnimationClipData {
    const last = Math.max(0, ...clip.tracks.flatMap((t) => t.keys.map((k) => k.time)));
    return last > clip.duration ? { ...clip, duration: last } : clip;
  }

  private static sorted(keys: AnimationKey[]): AnimationKey[] {
    return keys.sort((a, b) => a.time - b.time);
  }

  private static round(seconds: number): number {
    return Math.round(seconds * 1e5) / 1e5;
  }
}
