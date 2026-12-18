# ContextMenuComponent (`src/editor/shell/context-menu/context-menu.component.ts`)

This component manages the display and user interaction lifecycle of a context menu, handling both external clicks to dismiss it and internal action selections.

## Look here to
- How to trigger the closing of the context menu when clicking outside of it?
- Where is the state structure (`ContextMenuState`) defined for controlling menu visibility and content?
- How to emit an event when a user selects a specific `ContextMenuAction`?
- What is the mechanism for closing the menu after an action is performed?

## Not here
- The definition of `FileNode` or `ContextMenuAction`: found in [editor/assets/file-explorer/file-explorer.model.md](/editor/assets/file-explorer/file-explorer.model.md).
- The specific HTML structure or styling of the menu: defined in `context-menu.component.html` and `context-menu.component.scss`.

## How it works
### Handling Document Clicks
1. The component listens for `document:click` via `@HostListener`.
2. If `this.state().isVisible` is false, the event is ignored.
3. It checks if the click target is contained within `this.elementRef.nativeElement`.
4. If the click is outside, `this.close()` is called.

### Handling Action Clicks
1. The `onActionClick` method is invoked when an action item is clicked.
2. `event.stopPropagation()` prevents propagation.
3. If `currentState.node` exists, `actionExecuted.emit` is called with the action and node.
4. `this.close()` is called immediately after emitting the event.

### Closing the Menu
1. The private `close()` method updates the component state using `this.state.update` to set `isVisible` to false.

## Changing it
### Modifying the state structure
1. Update the `ContextMenuState` interface in this file to include new required properties.
2. Ensure any consuming component updates its state object to provide the new data.

### Changing the click-outside dismissal logic
1. Modify the condition inside `onDocumentClick` to change when `this.close()` is called.
2. Verify that `this.elementRef` correctly references the host element for accurate boundary checking.

## Contracts & pitfalls
- The component relies on the `ContextMenuState` model being correctly provided via `readonly state = model.required<ContextMenuState>()`.
- The `onActionClick` method assumes `currentState.node` is present before emitting `actionExecuted`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must be explicitly managed via the `state` model setter/updater.

## Configuration
No configuration.
