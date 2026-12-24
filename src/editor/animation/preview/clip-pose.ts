import { AnimationClipData, SceneEntity, TrackBinding, TrackPlayer, TrackSampler, TrackValue } from 'omega-game-engine';

interface Rest {
  entity: SceneEntity;
  binding: TrackBinding;
  value: TrackValue;
}

/**
 * Shows a clip on the edited scene's entities, and puts them back as they were:
 * the values the scene has are kept for each property the clip changes.
 */
export class ClipPose {
  private readonly rest = new Map<string, Rest>();

  constructor(readonly root: SceneEntity) {}

  /** Whether the entities are showing a clip. */
  get posed(): boolean {
    return this.rest.size > 0;
  }

  /** Shows the clip at a time. Properties no longer in it get their own value back. */
  apply(clip: AnimationClipData, time: number): void {
    const keys = new Set(clip.tracks.map((t) => TrackPlayer.keyOf(t)));
    for (const [key, rest] of this.rest) {
      if (keys.has(key)) continue;
      rest.binding.write(rest.value);
      this.rest.delete(key);
    }
    for (const track of clip.tracks) {
      const value = TrackSampler.sample(track, time);
      const binding = value === undefined ? null : TrackBinding.resolve(this.root, track);
      if (!binding) continue;
      this.keep(TrackPlayer.keyOf(track), binding, binding.read()!);
      binding.write(value!);
    }
  }

  /** Notes the scene's own value of a property, unless it is known. */
  keep(key: string, binding: TrackBinding, value: TrackValue): void {
    // An undone step builds entities anew: what was kept of the old one is not of this one.
    if (this.rest.get(key)?.entity !== binding.entity) this.rest.set(key, { entity: binding.entity, binding, value });
  }

  /** Puts everything back as the scene has it. */
  restore(): void {
    for (const rest of this.rest.values()) rest.binding.write(rest.value);
    this.rest.clear();
  }
}
