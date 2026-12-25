# AnimationPreviewService (`src/editor/animation/preview/animation-preview.service.ts`)

This service manages the display and interaction of an animation clip overlaid onto a scene entity, allowing for playback, state saving, and restoration.

## Look here to
- How to start displaying a specific animation clip on a root entity.
- How to retrieve changes made by the user on entities while the clip is playing.
- How to temporarily pause the animation playback to read the scene's current values.
- How to stop the animation preview and restore the entity's original state.
- How to check if a specific entity property is being animated by the currently displayed clip.

## Not here
- The definition of an animation clip or scene entity: provided by `omega-game-engine`.
- The structure of recorded changes: defined in `../model/clip-edits`.
- The specific implementation of pose application/restoration: handled by `ClipPose`.

## How it works
### Showing an animation clip
1. Call `show(root, clip, time, watched)`: Checks if the `root` entity matches the current `this.pose.root`. If not, it calls `stop()` and initializes new `ClipPose` and `ClipRecorder` instances for the `root`.
2. Sets `this.clip`, `this.time`, and sets `this.showing` to true.
3. If not suspended, it calls `this.pose.apply(clip, time)` to apply the clip's state and `this.recorder!.settle(watched)` to record watched entities.

### Retrieving user changes
1. Call `changes(entities)`: Checks if the service is suspended or if `this.pose` or `this.recorder` are null.
2. If active, it calls `this.recorder.changes(entities)` to get recorded changes.
3. It then iterates over these changes, calling `this.pose.keep(c.key, c.binding, c.before)` for each change to update the pose state.

### Suspending playback to read scene values
1. Call `suspend()`: Increments `this.suspended`. If this is the first suspension, it calls `this.pose?.restore()` to revert the entity to its scene values.
2. Returns a cleanup function that, when called, decrements `this.suspended`. If the count reaches zero and the service is active, it calls `this.pose.apply(this.clip, this.time)` to resume playback.
3. `atRest<T>(read: () => T)` uses `suspend()` and a `try...finally` block to execute the provided `read` function while suspended, ensuring `resume()` is always called.

### Stopping the preview
1. Call `stop()`: If not suspended, it calls `this.pose?.restore()` to revert changes. It then resets `this.pose`, `this.recorder`, and `this.clip` to null and sets `this.showing` to false.
2. Call `forget()`: Resets `this.pose`, `this.recorder`, and `this.clip` to null and sets `this.showing` to false, without restoring the entity's state.

## Changing it
### Modifying how the initial state is captured upon showing a new clip
1. Modify the logic inside `show()` to determine when `this.pose` and `this.recorder` are initialized (currently based on `this.pose?.root !== root`).
2. If initialization logic changes, ensure `ClipPose` and `ClipRecorder` constructors are compatible with the new state requirements.

### Changing the behavior when reading scene values during suspension
1. Modify `suspend()` to change the condition for calling `this.pose?.restore()`.
2. If the restoration logic changes, ensure the returned cleanup function correctly manages the `this.suspended` counter and subsequent re-application of the clip state.

## Contracts & pitfalls
- The service relies on `ClipPose.restore()` correctly reverting entity states when `stop()` or `suspend()` is called.
- `changes()` will return an empty array if `this.suspended` is true, meaning user input cannot be tracked while the scene is being read.
- `suspend()` returns a function that *must* be called to resume playback; failure to call it will leave the entity in a suspended state.
- `animates()` relies on `ClipEdits.entityOf(root, t)` correctly mapping tracks to entities based on the root entity.

## Configuration
No configuration.
