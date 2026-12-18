# PropCreatorComponent (`editor/props/creator/prop-creator.component.ts`)

This component manages the interface for creating and editing a specific prop, displaying its recipe on the right and its baked preview on the left.

## Look here to
- how to trigger opening the prop creator when a prop is requested via `editorState.requestedProp()`
- how to handle saving and discarding changes when closing the prop creator via `close()`
- what determines which recipe panel (Grass, Rock, Tree, Model) is displayed based on `state.doc()?.generator`
- how to implement global keyboard shortcuts (Ctrl/Cmd+S) to trigger saving
- how to determine the component's display name from the current file path

## Not here
- The definition of recipe types (`GrassRecipe`, `ModelRecipe`, etc.): see [editor/props/prop-types.md](/editor/props/prop-types.md).
- The logic for asset browsing and user prompts: see [editor/assets/explorer/assets-explorer.service.md](/editor/assets/explorer/assets-explorer.service.md).
- The core state management logic, including saving and opening files: see [editor/core/editor-state.service.md](/editor/core/editor-state.service.md).

## How it works
### Initialization and Request Handling
1. The component initializes by setting up an `effect` that monitors `editorState.requestedProp()`.
2. If a request (`req`) exists, the effect immediately clears the request in `editorState.requestedProp.set(null)` and calls `openRequested(req)`.
3. `openRequested(req)` checks if the current file matches the request ID; if not, it checks if the state is dirty and prompts the user via `explorer.ask()` to discard changes. If the user proceeds, `state.open(req)` is called.

### Lifecycle Event Handling
1. On `ngOnInit`, a global `keydown` event listener is attached to `window` with capturing phase (`true`).
2. On `ngOnDestroy`, the global `keydown` event listener is removed.

### Saving and Closing
1. The `close()` method checks if `state.dirty()` is true. If so, it prompts the user via `explorer.ask()` to discard changes, returning early if the user chooses not to discard. If not dirty, `state.close()` is called.
2. The `onKey` handler intercepts Ctrl/Cmd+S key combinations, prevents default behavior, and calls `state.save()`.

## Changing it
### Modifying the Prop Displayed in the Creator
1. Update the logic within the computed property `rock`, `grass`, `tree`, or `model` to handle a new generator type.
2. Ensure the corresponding panel component (e.g., `RockPanel`) is imported into the `@Component` imports array.
3. Update the `PropCreatorState` logic (if necessary) to correctly handle the new generator type's recipe structure.

### Changing the Keyboard Shortcut Behavior
1. Modify the condition inside `onKey` to check for a different key combination or action.
2. If the action changes from saving to something else, update the call from `void this.state.save()` to the new state manipulation method.

## Contracts & pitfalls
- The component relies on `PropCreatorState` to hold the authoritative state (`state.doc()`, `state.file()`, `state.dirty()`).
- The `openRequested` logic requires the user to be prompted via `explorer.ask()` if changes are dirty before opening a new file.
- The `onKey` handler uses `e.ctrlKey || e.metaKey` for cross-platform shortcut detection.
- Computed properties like `rock`, `grass`, etc., rely on `state.doc()?.generator` being one of the expected string literals ('rock', 'grass', 'tree', 'model').

## Configuration
No configuration.
