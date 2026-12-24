# ClipPose (`src/editor/animation/preview/clip-pose.ts`)

This class manages the temporary application of an animation clip onto a scene entity, ensuring that the entity's original property values are preserved and restored afterward.

## Look here to
- How to apply an animation clip to a scene entity at a specific time.
- How to ensure that properties not affected by the clip retain their original scene values.
- Where to find the method to revert all changes made by the clip.
- How to check if the entity is currently displaying an animation clip.

## Not here
- The definition of `AnimationClipData` or `SceneEntity` (see `omega-game-engine`).
- The logic for sampling animation values (handled by `TrackSampler`).
- The implementation details of property binding (`TrackBinding`).

## How it works
### Applying the clip pose
1. The `apply(clip, time)` method first iterates over the stored `rest` map. For any property key present in `this.rest` but *not* in the current `clip.tracks`, the stored original value is written back to the entity's binding, and that key is removed from `this.rest`.
2. It then iterates through every `track` in the `clip.tracks`.
3. For each track, `TrackSampler.sample(track, time)` calculates the animated value.
4. If a valid `TrackBinding` can be resolved for the root entity, the `keep` method is called to record the entity's current value for that property, and then the animated value is written to the binding via `binding.write(value!)`.

### Restoring the pose
1. The `restore()` method iterates over all entries in `this.rest`.
2. For each stored `Rest` object, the saved original value (`rest.value`) is written back to the corresponding binding (`rest.binding.write(rest.value)`).
3. Finally, `this.rest` is cleared.

## Changing it
### Modifying how properties are restored upon clip application
1. Modify the logic within `apply()` to change the condition under which a property is restored (e.g., changing `if (keys.has(key)) continue;` to exclude certain keys).
2. Ensure any changes to the restoration logic are tested against the `restore()` method's behavior.

### Altering the condition for saving an original value
1. Modify the `keep` method to change the condition for updating the stored state: `if (this.rest.get(key)?.entity !== binding.entity)`.
2. This affects when a property's original value is recorded, potentially leading to different behavior if the entity changes during the clip application.

## Contracts & pitfalls
- The `rest` map stores the original state; if `restore()` is not called, the entity will retain the clip's state.
- The `keep` method relies on `binding.entity` matching the stored entity to prevent overwriting state from a different instance.
- `apply()` assumes that if `TrackBinding.resolve` returns null, the track should be skipped for that entity.
- The `rest` map is keyed by property name (`key: string`).

## Configuration
No configuration.
