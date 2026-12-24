# AnimationSession (`src/editor/animation/animation-session.service.ts`)

This service manages the state, playback, recording, and editing workflow for animation clips associated with entities in the editor scene.

## Look here to
- How to switch the focus of the animation panel to a different entity's animator.
- Where to implement logic for recording manual changes to create animation keys.
- How to load and open a specific animation clip file by its URI.
- What triggers the saving of unsaved animation clip changes to disk.
- How to handle the transition between playing, previewing, and recording modes.

## Not here
- The definition of animation data structures like `AnimationClip` or `TrackBinding` (defined in `omega-game-engine`).
- The core logic for scene entity selection events (handled by [editor/scene/tree/scene-tree.service.md](/editor/scene/tree/scene-tree.service.md)).
- The mechanism for creating new entity behaviours (handled by [editor/scene/entities/behaviour-creator.service.md](/editor/scene/entities/behaviour-creator.service.md)).
- The actual file system read/write operations (handled by `AnimationFilesService`).

## How it works
### Initializing and Reacting to Scene Changes
1. The service subscribes to `editor.onSceneLoaded` and `editor.onSceneUpdated` from [editor/core/editor.service.md](/editor/core/editor.service.md) to refresh its state when the scene changes.
2. It subscribes to `SceneTreeService.onEntitySelected` to automatically follow the selected entity if the panel is active and not in posing mode.

### Activating and Deactivating the Panel
1. `activate()` sets `active = true`, calls `refresh()`, and attempts to follow the primary entity from [editor/scene/tree/scene-tree-menu.service.md](/editor/scene/tree/scene-tree-menu.service.md).
2. `deactivate()` sets `active = false`, stops any active preview, and flushes any pending saves.

### Following an Entity
1. `follow(entity)` determines the root entity (either the entity itself or its Animator's root) and sets it as the service's `root`.
2. It calls `close()` if the root changes, then calls `refresh()` and attempts to open the first available clip for that root.

### Opening a Clip
1. `open(uri)` checks if the URI is already open; if not, it closes the current clip.
2. It increments `opening` to handle concurrent requests, then calls `flush()` to ensure pending writes are complete.
3. It reads the clip data using `files.read(uri)` and, if the request is still current, opens the clip in the history.

### Creating a New Clip
1. `create(from?)` checks if the service is busy.
2. It calls `files.create()` to generate a new clip file, optionally based on an existing clip.
3. If the root lacks an `Animator` behaviour, it attempts to add one using `behaviours.add()`.
4. It adds the new clip to the Animator's list and emits scene update events.

### Time Control Flow (Playback/Seeking)
1. `togglePlay()` initiates an animation frame loop (`requestAnimationFrame`) if not already playing.
2. The step function calculates the time increment based on `performance.now()` and updates `time()`.
3. If the clip ends and looping is disabled, it sets `playing.set(false)` within `NgZone.run()`.
4. `pause()` cancels the animation frame loop and calls `seek()` to snap to the current time.
5. `seek(time)` records any manual changes, sets the `time` signal (snapping if requested), and calls `show()`.

### Recording Manual Changes
1. `setRecording(on)` manages the recording state. If turning on, it pauses playback and starts a `setInterval` timer calling `record()` every `RECORD_EVERY` ms.
2. `record()` checks if recording is active and playback is paused. If so, it calls `withChanges(clip)` to capture current state changes.
3. `withChanges(clip)` retrieves changes from `preview.changes(watched())` and applies them to the clip at the current time, creating keys if necessary.
4. `pose(apply)` specifically handles recording bone transformations by iterating over bones and creating keys for position/rotation properties.

### Saving Changes
1. `changed()` is called after any successful clip modification. It sets the `unsaved` state and schedules a write operation via `setTimeout` using `SAVE_DELAY`.
2. `flush()` clears the save timer and initiates the write process if `unsaved` data exists, chaining it onto the current `saving` promise.
3. `write()` executes `files.write()` and, upon success, reloads clips for any Animators still present in the scene that reference the written clip.

## Changing it
### Modifying the Recording Interval
1. Change the value of `RECORD_EVERY` constant.
2. If the change affects performance, review the logic within `setRecording` to ensure the timer is cleared correctly on deactivation.

### Changing the Auto-Save Delay
1. Change the value of `SAVE_DELAY` constant.
2. Ensure that `flush()` is called correctly in `deactivate()` to prevent data loss when the panel closes.

### Altering How Posing Records Keys
1. Modify the logic inside `pose()` to change which properties are tracked (e.g., adding scale tracking).
2. If adding new properties, ensure `TrackBinding.pathTo` and the property list (`['rotation']` or `['position', 'rotation']`) are updated correctly.

## Contracts & pitfalls
- The service relies on `AnimationFilesService` to handle persistence; failure in `files.read()` or `files.write()` results in toasts and state rollback, but the calling context must handle the resulting null state.
- `record()` only captures changes if `this.recording()` is true AND `this.playing()` is false.
- `pose()` assumes the existence of `this.skeleton()` and `this.clip()` when called, otherwise, it returns early.
- Changes are batched and written asynchronously via `flush()` after `SAVE_DELAY`, meaning immediate persistence is not guaranteed unless `flush()` is called manually (e.g., in `deactivate()`).
- `targetOf` enforces a 'shortest' turn constraint for rotation when dealing with bones, which is a specific geometric assumption.

## Configuration
No configuration.
