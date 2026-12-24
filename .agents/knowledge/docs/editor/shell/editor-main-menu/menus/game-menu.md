# GameMenu (`editor/shell/editor-main-menu/menus/game-menu.ts`)

This class is responsible for defining the menu items available in the game-related section of the editor's main menu.

## Look here to
- determine which menu items are available in the game menu
- check the current state (playing, paused) to enable/disable menu actions
- find the logic for triggering scene play, pause, or stop
- see how the build game action is initiated

## Not here
- The structure of a menu item: defined in [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).
- The implementation details of scene control: handled by [editor/core/editor.service.md](/editor/core/editor.service.md).
- The service responsible for launching builds: [../game-build-launcher.ts](/editor/shell/editor-main-menu/menus/game-build-launcher.md).

## How it works
### Generating Menu Items
1. The `items()` method is called to generate the menu structure.
2. It reads the current host state (`playing`, `isPaused`) from `this.host.host`.
3. It retrieves the current scene from `this.editor.scene`.
4. It constructs an array of `MenuNode` objects, conditionally setting `disabled` flags based on the host state and scene existence.
5. Actions like playing, pausing, and stopping call corresponding methods on `this.editor`.
6. The build action calls `this.builds.open()`.

## Changing it
### Modifying Play/Pause/Stop Logic
1. Update the `disabled` logic within the `items()` method to reflect new state requirements.
2. If the underlying scene control behavior changes, update the corresponding methods in [editor/core/editor.service.md](/editor/core/editor.service.md).

### Altering Build Menu Behavior
1. Modify the `run` function for the 'build' item in `items()` to call a different method on `this.builds`.
2. Ensure the new behavior is compatible with the contract exposed by `GameBuildLauncher`.

## Contracts & pitfalls
- The menu item labels depend on the current state (`isPaused`) via the `tr` function, which relies on the internationalization system ([i18n/i18n.md](/i18n/i18n.md)).
- The 'play' button is disabled if no scene exists OR if the scene is already playing and not paused.
- The 'pause' button is disabled if the game is not playing OR if it is already paused.
- The 'stop' button is disabled if the game is not currently playing.

## Configuration
No configuration.
