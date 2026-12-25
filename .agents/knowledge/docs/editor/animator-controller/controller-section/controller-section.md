# AnimatorControllerSection (`src/editor/animator-controller/controller-section/controller-section.ts`)

This component manages the lifecycle and display of an Animator controller section, allowing it to be created from clips, opened in a window, or removed.

## Look here to
- How do I trigger the creation of an Animator controller from the available clips?
- Where is the logic to open the Animator controller in a dedicated window?
- How can I programmatically remove the Animator controller associated with this section?
- What controls the summary display of the controller (states, transitions, parameters)?

## Not here
- The definition of `Animator` or `AnimatorControllers` is in `omega-game-engine`.
- The core scene state management is handled by `EditorService` ([editor/core/editor.service.md](/editor/core/editor.service.md)).
- Window management logic is centralized in `WindowService` ([editor/shell/window/window.service.md](/editor/shell/window/window.service.md)).

## How it works
### Creating and Editing the Controller
1. The `behaviour` input is set, which initializes the `animator` and calls `refresh()`.
2. Calling `create()`: It extracts clip names from `this.animator.clipList` or `this.animator.clipNames`.
3. It calls `this.animator.useController(AnimatorControllers.fromClips(names))` to apply the controller.
4. `this.changed()` is called, which updates the UI via `this.refresh()` and emits `onSceneUpdated` via `this.editor.onSceneUpdated`.
5. `this.edit()` is called, which opens the controller window using `AnimatorControllerWindow.open` with the animator's UUID.

### Removing the Controller
1. Calling `remove()` first prompts the user via `confirm(tr('question.remove_controller'))`.
2. If confirmed, it calls `this.animator.useController(null)` to clear the controller.
3. `this.changed()` is called to update the UI state.

## Changing it
### Modifying Controller Creation Logic
1. Change the logic inside `create()` to derive clip names differently (e.g., from a different property on the animator).
2. Ensure that if the clip list is empty, the fallback logic using `this.animator.clipNames.filter((n) => n)` remains correct for the desired use case.
3. Verify that calling `this.changed()` correctly triggers the necessary downstream updates in the editor.

### Changing Window Opening Behavior
1. Modify `edit()` to pass different arguments to `AnimatorControllerWindow.open` if the window opening parameters need adjustment.
2. Ensure that `this.animator.uuid` and `this.animator.parent?.name` are correctly populated before calling `edit()`.

## Contracts & pitfalls
- The `behaviour` input must be provided (`required: true`) and must be an instance of `Animator`.
- The `create()` method relies on `this.animator.clipList` or `this.animator.clipNames` being populated correctly to generate controller names.
- Calling `remove()` requires user confirmation via `confirm(tr('question.remove_controller'))` to execute the controller removal.
- The `refresh()` method relies on `this.animator.controller` existing to correctly populate the `summary` signal.

## Configuration
No configuration.
