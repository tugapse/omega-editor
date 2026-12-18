# EditorMainMenuSpec (`editor/shell/editor-main-menu/editor-main-menu.spec.ts`)

This file contains unit tests for the `EditorMainMenu` component, verifying its structure, menu item states, and behavior based on the state of the editor environment.

## Look here to
- verify the default menu structure and ensure every menu has items
- test when context-sensitive actions (like delete) become enabled based on selection
- check how the 'Pause' and 'Stop' menu items are enabled/disabled based on the editor's playback state
- confirm that view selection items are correctly marked as checked or disabled based on the active view mode

## Not here
- The definition of the `EditorMainMenu` component itself (see [editor/shell/editor-main-menu/editor-main-menu.md](/editor/shell/editor-main-menu/editor-main-menu.md)).
- The implementation details of the services being tested, such as [EditorHostService](/editor/core/editor-host.service.md) or [SceneTreeMenuService](/editor/scene/tree/scene-tree-menu.service.md).
- The structure of the `MenuNode` objects (see [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md)).

## How it works
### Testing Menu Structure
1. `TestBed.configureTestingModule` sets up the testing environment, injecting `EditorMainMenu` and `testProviders`.
2. `TestBed.createComponent` creates the instance of `EditorMainMenu`.
3. The `it('has rows in every menu, each with an id of its own', ...)` test iterates over `menu.menus` to assert the expected list of menu IDs (`file`, `edit`, `entity`, etc.).
4. It then iterates through each menu to verify that all items within that menu have a non-empty ID and that all item IDs are unique within that menu.

### Testing Context-Sensitive Actions
1. The test initializes the `SceneTreeMenuService` by setting its `tree` property to simulate a selection state (e.g., `selectedEntities` returning one entity).
2. It asserts that context-dependent items (like 'delete') change from disabled to enabled when a selection is present.

### Testing Playback State Dependencies
1. The test mocks the `EditorHostService` by setting its `host` property to a state where `playing` is false.
2. It asserts that playback controls ('stop') are disabled when not playing.
3. It modifies the mock host state (`host.playing = true`) and re-asserts that controls are now enabled.

### Testing View Mode State
1. The test injects `EditorService` and calls `editor.viewMode.set('game')`.
2. It asserts that the corresponding view item ('game-view') is marked as `checked` and other views are not.

## Changing it
### Modifying the default menu structure
1. Modify the expected menu IDs in the `it('has rows in every menu, each with an id of its own', ...)` test case.
2. Ensure the corresponding menu definitions in the actual component are updated.

### Changing the conditions for enabling 'delete'
1. Update the mock setup for `SceneTreeMenuService` within the `it('offers what acts on a selection only with one', ...)` test.
2. Adjust the expected state (`.toBeFalse()` or `.toBeTrue()`) based on the new selection logic.

## Contracts & pitfalls
- The test relies on the internal structure of `menu.menus` containing specific IDs (`file`, `edit`, etc.) which must remain consistent with the component's implementation.
- The test assumes that `SceneTreeMenuService` and `EditorHostService` can be successfully injected and mocked via `TestBed.inject`.
- The helper functions `flat`, `items`, and `item` rely on the `menu` instance being fully initialized and populated during `beforeEach`.

## Configuration
No configuration.
