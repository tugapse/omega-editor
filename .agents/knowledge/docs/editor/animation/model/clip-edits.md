# ClipEdits (`src/editor/animation/model/clip-edits.ts`)

This file provides static utility methods for manipulating and querying keyframes and tracks within an `AnimationClipData` structure.

## Look here to
- How to snap a given time to the nearest frame in an `AnimationClipData`?
- What is the process for setting a new keyframe at a specific time on a track?
- How do I remove all keys associated with a specific track key?
- How can I move a set of keys across multiple tracks by a uniform time offset?
- Where is the logic for determining if a value should use 'step' or 'smooth' easing?
- How do I copy keys from one time point to another for pasting?

## Not here
- The definition of `AnimationClipData` or `AnimationTrack` itself (see `omega-game-engine` types).
- The specific implementation of `TrackPlayer.keyOf` or `TrackBinding.entityAt` (these are external engine calls).
- The definition of `KeyEase` or `TrackValue` (these are external engine types).

## How it works
### Setting a Keyframe
1. Call `ClipEdits.setKey(clip, target, time, value, ease?)`.
2. Determine the existing track using `TrackPlayer.keyOf(target)` and `ClipEdits.track(clip, key)`.
3. Identify the key immediately before the target time (`before`) and the key exactly at the target time (`kept`).
4. Create the new key (`next`), defaulting ease if not provided, using `ClipEdits.defaultEase` as a final fallback.
5. Construct the new list of keys by filtering out `kept` and adding `next`.
6. Rebuild the tracks, either updating the existing track or creating a new one if it didn't exist.
7. Finalize the clip structure using `ClipEdits.fit`.

### Moving Keys
1. Call `ClipEdits.moveKeys(clip, refs, by)`.
2. Calculate the necessary time shift (`shift`) based on the input `by` and the minimum time in `refs`.
3. If `shift` is negligible, return the original clip.
4. For each track, identify keys that match the `refs` set.
5. Apply the time shift to these moving keys using `ClipEdits.snap`.
6. Reconstruct the track keys, ensuring keys that land on others are handled by the filtering logic.
7. Return the modified clip and the updated key references.

### Pasting Copied Keys
1. Call `ClipEdits.paste(clip, copied, time)`.
2. Initialize `next` to the original `clip`.
3. Iterate through each copied target and its keys.
4. For each key, calculate the snapped target time (`at`) relative to the paste time.
5. Update `next` by calling `ClipEdits.setKey` with the copied key's value and ease.
6. Record the resulting key reference in the `refs` array.

## Changing it
### Adjusting Keyframe Interpolation Logic
1. Modify `ClipEdits.defaultEase(target, value)` to change the logic for determining 'step' vs 'smooth' easing.
2. If the logic relies on specific properties, ensure the `TrackTarget` structure remains consistent with `omega-game-engine` expectations.

### Modifying Keyframe Clustering Tolerance
1. Change the constant `SAME` (currently `1e-4`) to alter how close two time values must be to be considered the same key.
2. Update any logic that relies on this tolerance, such as `ClipEdits.keyAt` or `ClipEdits.has`.

## Contracts & pitfalls
- `ClipEdits.setKey` assumes that if a key already exists at the target time, it is replaced, but the logic attempts to keep the preceding key's ease if available.
- `ClipEdits.moveKeys` uses `ClipEdits.snap` to ensure all moved keys land on valid, discrete frames of the clip.
- `ClipEdits.fit` automatically adjusts `clip.duration` to the time of the latest key if it exceeds the specified duration.
- `ClipEdits.copy` calculates key times relative to the *earliest* key in the reference set (`start`).

## Configuration
No configuration.
