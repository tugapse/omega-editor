# ControllerSession (`src/editor/animator-controller/controller-session.ts`)

This class manages the connection between an editor window's view of an AnimatorController and the actual Animator instance running within the game scene. It synchronizes the controller data, selection, and live state during gameplay.

## Look here to
- How to initialize a `ControllerSession` for a specific Animator UUID.
- Where to apply an edited `AnimatorControllerData` to the running Animator.
- How to read the real-time parameter values from the Animator while the game is running.
- How to detect when the Animator is no longer present in the scene.
- How to handle renaming a state during an `apply` operation.

## Not here
- The definition of `AnimatorControllerData` or `Animator` itself (see `omega-game-engine`).
- The logic for scene updates or entity management (see [editor/core/editor.service.md](/editor/core/editor.service.md)).
- The structure of the game scene (`Scene` type).

## How it works
### Opening the Session
1. Call `open(animatorId: string)` to set the target `animatorId` and immediately call `find(this.editor.scene)` to locate the Animator.
2. Start an external interval timer (`setInterval`) running `watch()` outside of Angular's zone to poll the Animator state every 150ms.
3. Subscribe to `this.editor.onSceneUpdated` to trigger `find(scene)` whenever the scene changes.

### Finding the Animator
1. `find(scene: Scene | undefined)` is called on initialization and scene updates.
2. It uses `ControllerSession.findAnimator(scene, this.animatorId)` to locate the Animator.
3. If found, it updates `this.controller` with the Animator's current controller, populates `this.clips` from both `animator.clipUris` and `animator.clipNames`, and calls `dropStaleSelection()`.

### Watching Live State
1. The `watch()` method is called periodically by the interval timer.
2. It checks if the scene is running and if the Animator exists and has a controller.
3. If running, it iterates over `animator.controller.parameters`, calls `animator.get(p.name)` for each parameter, and sets `this.live` with the resulting state and values.
4. If not running, it clears `this.live` if it was previously set.

### Applying Edits
1. `apply(next: AnimatorControllerData, rename?: { from: string; to: string })` is the entry point for applying changes.
2. It checks if `next` is different from the current `this.controller()`.
3. If different, it calls `animator.useController(next)` and sets `this.controller.set(next)`.
4. If a `rename` object is provided and the selection matches the rename criteria, `this.selection` is updated to the new state name.
5. `this.dropStaleSelection()` is called to validate the selection against the new controller data.
6. Finally, `this.editor.onSceneUpdated.emit(this.editor.scene)` is called to notify other parts of the editor of the change.

## Changing it
### Updating the polling frequency
1. Modify the interval time in `open()`: `this.zone.runOutsideAngular(() => (this.timer = setInterval(() => this.watch(), <new_ms>)))`.
2. Ensure the new interval time is appropriate for the game loop latency.

### Changing how selection is validated after an update
1. Modify `dropStaleSelection()` to check for other invalid states besides state existence or transition index validity.
2. If adding new validation logic, ensure it correctly interacts with `this.controller()` and `this.selection()`.

## Contracts & pitfalls
- The `live` signal relies on `ControllerSession.sameLive` for equality checks; changes to this static method will affect when the signal updates.
- `apply()` relies on `this.animator()` returning a valid Animator instance; if the Animator is removed from the scene between the call to `animator()` and `animator.useController(next)`, the operation may fail silently or unexpectedly.
- The external `setInterval` timer must be correctly cleared in `ngOnDestroy()` to prevent memory leaks.
- `ControllerSession.findAnimator` assumes the Animator is a direct behaviour on an entity within the scene objects.

## Configuration
No configuration.
