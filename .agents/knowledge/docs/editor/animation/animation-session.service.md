# AnimationSession (`editor/animation/animation-session.service.ts`)

This service manages the state, playback, recording, and editing workflow for animation clips associated with entities in the editor scene.

## Look here to
- How do I change the interval for automatically recording manual changes?
- Where is the logic to load a specific animation clip file by URI?
- How can I programmatically create a new animation clip from an existing one?
- What triggers a refresh of the animation panel when the scene changes?
- How is the playback time synchronized with the visual preview?
- Where is the logic for snapping keyframes to the nearest existing key?

## Not here
- The definition of `SceneEntity` or `Animator` behavior: found in related engine modules.
- The specific implementation of file reading/writing: handled by `AnimationFilesService` ([./animation-files.service.md](/editor/animation/animation-files.service.md)).
- The UI interaction for selecting entities: managed by `SceneTreeMenuService` ([./scene/tree/scene-tree-menu.service.md](/editor/scene/tree/scene-tree-menu.service.md)).
- The core scene object structure: managed by `EditorService` ([./core/editor.service.md](/editor/core/editor.service.md)).

## How it works
### Initializing and Reacting to Scene Events
1. The constructor subscribes to `EditorService.onSceneLoaded` and `EditorService.onSceneUpdated` to trigger `sceneChanged()` or `refresh()` respectively.
2. It subscribes to `SceneTreeService.onEntitySelected` to call `follow(entity)` if the panel is active and not in posing mode.

### Activating and Deactivating the Panel
1. `activate()` sets `active = true`, calls `refresh()`, and calls `follow(selected)` using the entity from `SceneTreeMenuService`.
2. `deactivate()` sets `active = false`, calls `stopPreview()`, and ensures pending writes are flushed via `flush()`.

### Following an Entity
1. `follow(entity)` determines the `root` entity (either the entity itself or its `Animator`'s root).
2. If the root changes, it calls `close()` and sets the new `root` signal.
3. It calls `refresh()` and attempts to open the first clip found on the root.

### Opening a Clip
1. `open(uri)` checks if the URI is already open; if not, it calls `closeClip()`.
2. It increments `opening` ticket, sets the `uri`, and attempts to `flush()` pending writes.
3. It reads the clip file using `AnimationFilesService.read(uri)`.
4. If successful and the ticket matches, it calls `history.open(clip)`.

### Creating a New Clip
1. `create(from?)` checks if the root exists and if the panel is not busy.
2. It calls `AnimationFilesService.create()` to generate a new file, optionally copying from `from`.
3. If the root lacks an `Animator`, it adds one using `BehaviourCreatorService`.
4. It adds the new file to `AnimatorClipList` and calls `ClipReload.of(animator)`.
5. It emits scene update events via `EditorService` and calls `open(file.uri)`.

### Playback Control
1. `togglePlay()` starts or stops playback using `requestAnimationFrame` within `NgZone.runOutsideAngular`.
2. The step function calculates the time increment, advances the `playhead`, and calls `show()` to update the preview.
3. `pause()` cancels the animation frame and calls `seek(this.playhead.at)`.
4. `stopPreview()` pauses playback and stops the preview service.

### Recording Manual Changes
1. `setRecording(on)` manages the recording state. If turning on, it pauses playback and starts `setInterval` to call `record()` every `RECORD_EVERY` ms.
2. `record()` checks if recording is active and playback is paused; if so, it calls `withChanges(clip)` and updates the clip via `change()`.
3. `withChanges(clip)` queries `AnimationPreviewService.changes()` based on the watched entities and applies keyframes at the current playhead time.

### Applying Pose Changes
1. `pose(apply)` pauses playback and records the state.
2. It iterates over bones in the skeleton, determines the target property, and uses `ClipEdits.setKey` to record the bone's state at the current time.

### Saving State
1. `flush()` clears any pending `setTimeout` and initiates the write operation if `unsaved` data exists, chaining it onto the current `saving` promise.
2. `write()` calls `AnimationFilesService.write(uri, clip, project)` and then iterates over all entities to reload any Animators referencing the written clip.
3. `changed()` updates the `unsaved` state and schedules a write via `setTimeout` using `SAVE_DELAY`.

## Changing it
### Modifying Automatic Saving Delay
1. Change the constant `SAVE_DELAY` at the top of the file to adjust how long the system waits before writing unsaved changes.
2. This affects the behavior of `changed()`.

### Changing Recording Frequency
1. Change the constant `RECORD_EVERY` at the top of the file to adjust how often manual changes are sampled during recording.
2. This affects the interval set in `setRecording()`.

### Altering Clip Loading Behavior
1. Modify the logic within `open(uri)` to change how the `ClipHistory` is updated or how errors are handled when reading a clip via `AnimationFilesService.read(uri)`.

## Contracts & pitfalls
- The `root` signal must be set before `pose()` or `addKey()` can reliably resolve targets using `TrackBinding.pathTo()`.
- `record()` will not execute if `playing()` is true, even if `recording()` is true, unless playback is manually paused first.
- `flush()` relies on `unsaved` being correctly populated in `changed()`; if `changed()` is bypassed, data might not save.
- `withChanges()` assumes the `root` entity exists when calculating targets for recorded changes.

## Configuration
No configuration.
