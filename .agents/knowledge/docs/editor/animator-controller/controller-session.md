# ControllerSession (`src/editor/animator-controller/controller-session.ts`)

This class manages the state, live parameters, and controller data for a specific Animator instance within the editor environment, allowing panels to interact with the running game state.

## Look here to
- How do I find the `Animator` instance associated with a specific UUID within the current scene?
- How should I update the `AnimatorControllerData` on the live `Animator` instance from the editor panels?
- What triggers the update of the `live` state while the game is running?
- How is the `ControllerSession` notified when the underlying scene changes?

## Not here
- The definition of `Animator`, `AnimatorControllerData`, `AnimatorControllers`, or `Scene` are defined in `omega-game-engine`.
- The mechanism for scene updates is handled by `EditorService` ([editor/core/editor.service.md](/editor/core/editor.service.md)).

## How it works
### Initialization and Scene Watching
1. `open(animatorId)` is called, setting the `animatorId` and calling `find(this.editor.scene)` to locate the Animator.
2. An interval timer is started to periodically call `watch()` every 150ms.
3. A subscription to `this.editor.onSceneUpdated` is established, which calls `find(scene)` whenever the scene updates.

### Finding the Animator
1. `find(scene)` locates the `Animator` using `ControllerSession.findAnimator(scene, this.animatorId)`.
2. If found, it updates `this.found` and synchronizes `this.controller` with the Animator's current controller.
3. It populates `this.clips` from both `animator.clipUris` and `animator.clipList`.
4. `dropStaleSelection()` is called to ensure the selection remains valid against the newly loaded controller.

### Watching Live State
1. `watch()` checks if the editor scene is running and if the Animator has a controller.
2. If running, it iterates over `animator.controller.parameters`, reads the current value from the Animator using `animator.get(p.name)`, and sets `this.live` with the state and parameter values.
3. If not running, it clears `this.live` if it was previously set.

### Applying Edits
1. `apply(next, rename)` compares the incoming `next` data with `this.controller()`.
2. If different, it calls `animator.useController(next)` to apply the change to the live Animator.
3. `this.controller` is updated, and if a `rename` map is provided and the selection matches, `this.selection` is updated to reflect the renamed state.
4. `this.editor.onSceneUpdated.emit(this.editor.scene)` is called to notify other systems of the change.

## Changing it
### Modifying the polling interval for live state updates
1. Change the interval value in `open()` from `150` to the desired time.
2. Ensure the corresponding `clearInterval` call in `ngOnDestroy()` is updated if the interval variable name changes.

### Changing how selection is invalidated
1. Modify the logic inside `dropStaleSelection()` to check for different conditions when invalidating `this.selection`.
2. If the logic changes, ensure that `apply()` still calls `dropStaleSelection()` after applying controller updates.

## Contracts & pitfalls
- The `ControllerSession` relies on `EditorService` ([editor/core/editor.service.md](/editor/core/editor.service.md)) to provide the current `Scene` and emit updates.
- `findAnimator` assumes that the `Animator` instance, if present, is an instance of `Animator` and has a `uuid` property matching `this.animatorId`.
- `watch()` relies on `animator.get(p.name)` returning `undefined` if the parameter is not set, which dictates how `this.live` is populated.
- The `apply` method assumes that if a state is renamed, the target state (`rename.to`) exists within the `next.states` array.

## Configuration
No configuration.
