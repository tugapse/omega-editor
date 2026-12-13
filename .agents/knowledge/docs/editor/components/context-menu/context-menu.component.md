# ContextMenuComponent (`editor/components/context-menu/context-menu.component.ts`)

This component manages the visibility, position, and interaction lifecycle of the context menu displayed over a file node in the editor.

## Look here to
- How to programmatically show the context menu at a specific location for a given file node.
- Where to handle the execution of a selected context menu action.
- How to ensure the context menu closes when the user clicks outside of it.

## Not here
- The definition of a file node: see `FileNode` in `../file-explorer/file-explorer.model`.
- The structure of available actions: see `ContextMenuAction` in `../file-explorer/file-explorer.model`.

## How it works
### Closing the menu on outside click
1. The component listens for a `document:click` event via `@HostListener`.
2. If `this.state().isVisible` is true, it checks if the click target is contained within the component's element (`this.elementRef.nativeElement.contains(event.target)`).
3. If the click is outside, `this.close()` is called, which updates the state to set `isVisible` to false.

### Executing a context menu action
1. The `onActionClick` method is triggered when a menu item is clicked.
2. It stops event propagation (`event.stopPropagation()`).
3. It checks if `currentState.node` exists.
4. If a node exists, it emits the action and node via the `actionExecuted` output event.
5. Finally, it calls `this.close()`.

## Changing it
### Modifying the menu visibility logic
1. Update the logic within `onDocumentClick` if the condition for closing the menu needs refinement (e.g., adding checks for specific key presses).
2. Ensure the component's state is correctly updated via `this.state.update` to reflect the new visibility status.

## Contracts & pitfalls
- The component relies on the `state` model being provided with a valid `ContextMenuState` object upon initialization.
- The `actionExecuted` output relies on `currentState.node` being non-null when an action is clicked; failure to provide a node will result in no emission.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must be explicitly triggered via `this.state.update` or by providing a new state object.

## Configuration
No configuration.
