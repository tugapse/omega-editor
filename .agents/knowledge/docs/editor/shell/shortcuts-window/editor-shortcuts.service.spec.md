# EditorShortcutsServiceSpec (`editor/shell/shortcuts-window/editor-shortcuts.service.spec.ts`)

This file contains unit tests for the `EditorShortcutsService`, verifying how keyboard shortcuts are intercepted and routed based on the active element in the editor viewport.

## Look here to
- verify if the `EditorShortcutsService` correctly triggers actions when the canvas is focused.
- check if shortcuts are ignored when the user is typing in an `<input>` element.
- confirm that shortcuts are disabled when the game state is set to playing via `EditorHostService`.
- test the specific key bindings for actions like 'z' (undo) or 'd' (duplicate).

## Not here
- The implementation details of the shortcuts themselves: these are in `EditorShortcutsService`.
- The logic for scene entity selection: this is managed by `SceneTreeMenuService` ([editor/scene/tree/scene-tree-menu.service.md]).
- The definition of the `SceneEntity` structure: this is imported from `omega-game-engine`.

## How it works
### Test Setup and Teardown
1. `beforeEach`: Configures the testing module using `testProviders` ([testing/test-providers.md]), injects `SceneTreeMenuService` and `EditorShortcutsService`, mocks `SceneTreeMenuService` actions (undo, redo, etc.), starts `shortcuts`, and sets up a DOM structure containing a canvas, input, and scene tree.
2. `afterEach`: Stops `shortcuts` and removes the test DOM element.

### Testing Canvas Interaction
1. The test simulates a keydown event on the canvas element using the `press` helper function.
2. It asserts that specific key presses (e.g., 'z') result in the corresponding action method on `SceneTreeMenuService` being called (e.g., `actions.undo`).
3. It verifies that specific key combinations (e.g., Ctrl+Shift+Z) trigger different actions (e.g., `actions.redo`).

### Testing Input/Panel Isolation
1. The test simulates keydown events on the `<input>` and `<p>` elements within the test area.
2. It asserts that the `EditorShortcutsService` does not trigger any actions (`actions.undo` is not called) when the input or panel elements receive focus.

### Testing Game Play State
1. The test mocks `EditorHostService` ([editor/core/editor-host.service.md]) to set `playing: true`.
2. It simulates a keydown event on the canvas and asserts that no actions are called, confirming the service respects the game play state.

## Changing it
### Modifying Key Bindings
1. Update the `press` helper function if the event creation logic needs modification.
2. Modify the `it` blocks to test new key combinations by changing the arguments passed to `press`.
3. If the service relies on a different entity selection mechanism, update the mock setup for `actions.tree` in `beforeEach`.

## Contracts & pitfalls
- The test setup relies on the DOM structure being present and correctly populated in `beforeEach` for all tests to run.
- The `press` helper assumes that dispatching the event is sufficient to trigger the service logic; it checks `event.defaultPrevented` to confirm the service successfully intercepted and handled the event.
- The test assumes that `EditorHostService` can be mocked to control the `playing` state for testing shortcut disabling.

## Configuration
No configuration.
