# GameMenu (`src/editor/shell/editor-main-menu/menus/game-menu.ts`)

This class is responsible for generating the list of interactive menu items available in the game control section of the editor interface.

## Look here to
- How do I modify the logic for enabling/disabling the 'play' menu item?
- Where is the logic to toggle the game mute state defined for the menu?
- How can I change the actions triggered by the 'build' menu item?
- What determines if the 'pause' or 'stop' buttons are active?

## Not here
- The structure of the `MenuNode` object: defined in [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).
- The underlying scene object itself: managed by [editor/core/editor.service.md](/editor/core/editor.service.md).
- The host state (playing/paused): retrieved from [editor/core/editor-host.service.md](/editor/core/editor-host.service.md).

## How it works
### Generating the menu items
1. The `items()` method is called to generate the menu structure.
2. It retrieves the current host state (`playing`, `isPaused`) from `this.host.host`.
3. It retrieves the current scene from `this.editor.scene`.
4. It constructs an array of `MenuNode` objects, where each node's `run` function executes a specific command on the `EditorService` or calls `this.builds.open()`.
5. Menu item enablement/disabling is determined by checking the state variables (`playing`, `isPaused`, `scene` existence) against the required conditions for each action.

## Changing it
### Modifying the 'play' button behavior
1. Update the condition in the first `MenuNode` definition within `items()` to change when the 'play' button is disabled.
2. If the action needs to change, modify the `run` function to call a different method on `this.editor`.

### Changing the build process trigger
1. Modify the `run` function for the 'build' menu item to call a different method on `this.builds` or another service.

## Contracts & pitfalls
- The `items()` method relies on `this.host.host` being present to correctly determine the state of playing/pausing.
- The `run` functions are executed when the menu item is clicked; ensure the underlying service calls handle concurrent execution if multiple items are triggered rapidly.
- The `disabled` property logic must correctly reflect the desired UI state based on the current editor state.

## Configuration
No configuration.
