# EditorShortcutsService (`src/editor/shell/shortcuts-window/editor-shortcuts.service.ts`)

This service manages global keyboard shortcuts for the editor, dispatching key events based on the current application state and focus target.

## Look here to
- How to enable or disable global keydown event listening for the editor shortcuts.
- Where to modify the conditions under which shortcuts are processed (e.g., when the viewport is not 'canvas').
- How to change the specific key combinations that trigger undo/redo actions in the Inspector.
- Where to adjust the list of DOM elements that ignore shortcut handling (`ELSEWHERE`).
- How to implement custom actions for specific key presses (e.g., 'f2' for renaming).

## Not here
- The specific logic for undo/redo operations: handled by the actions exposed in [editor/scene/tree/scene-tree-menu.service.ts](/editor/scene/tree/scene-tree-menu.service.md).
- The definition of what constitutes a valid entity selection or primary entity: managed by [editor/scene/tree/scene-tree-menu.service.ts](/editor/scene/tree/scene-tree-menu.service.md).
- The state of the central view or editor mode: read from [editor/core/editor-state.service.ts](/editor/core/editor-state.service.md) and [editor/core/editor.service.md](/editor/core/editor.service.md).
- The definition of field typing state: managed by [editor/scene/history/field-typing.ts](/editor/scene/history/field-typing.md).

## How it works
### Global Keydown Listener Flow
1. `start()` registers the `onKey` handler to the global `document` `keydown` event with capture phase (`true`).
2. `onKey` is triggered on a key press. It immediately returns if `event.defaultPrevented` or `event.altKey` is true.
3. It calls `applies(event.target)` to check if the shortcut should be processed based on the current application state.
4. If `applies` returns true, it determines the action by calling `actionOf(event)` (for direct actions) or `stepIn(event)` (for context-specific actions like Inspector undo/redo).
5. If an action is found, `event.preventDefault()` and `event.stopPropagation()` are called, and the action is executed, unless the event is a repeat.

### Inspector Undo/Redo Flow
1. `onKey` calls `stepIn(event)` if the target is not covered by `applies`.
2. `stepIn` checks if Ctrl/Meta is pressed and the key is 'z' or 'y', and if `FieldTyping.active` is false.
3. It further checks if the target is within an `editor-inpector` element and if `applies(document.body)` is true.
4. If conditions pass, it returns a function that calls `this.actions.redo()` or `this.actions.undo()` based on the key ('y' or Shift+key).

### Direct Action Flow
1. `onKey` calls `actionOf(event)` if the target is covered by `applies`.
2. `actionOf` first checks if a terrain tool is active and restricts keys to 'z' or 'y' if so.
3. It checks for Ctrl/Meta key combinations:
    - If no Ctrl/Meta, it checks for Shift+Delete (remove selected) or F2 (rename primary/selected).
    - If Ctrl/Meta is pressed, it checks for 'z' (undo/redo) or 'y' (redo).
    - It handles 'c' (copy selected) or 'x' (cut selected) if text is selected on the page.
    - It handles 'v' (paste primary) or 'd' (duplicate selected).

## Changing it
### Modifying the list of elements that ignore shortcuts
1. Edit the `ELSEWHERE` array definition in `src/editor/shell/shortcuts-window/editor-shortcuts.service.ts`.
2. Add or remove specific CSS selectors to control which DOM elements capture keyboard events before this service sees them.

### Changing the condition for processing shortcuts in the Inspector
1. Modify the `stepIn` method in `src/editor/shell/shortcuts-window/editor-shortcuts.service.ts`.
2. Adjust the checks involving `FieldTyping.active` or the target element's closest ancestor to `editor-inpector`.

### Implementing a new Ctrl/Meta shortcut action
1. In `src/editor/shell/shortcuts-window/editor-shortcuts.service.ts`, locate the `actionOf` method.
2. Add a new `case` statement within the Ctrl/Meta block or the non-Ctrl/Meta block, returning a function that calls the appropriate method on `this.actions` from [editor/scene/tree/scene-tree-menu.service.ts](/editor/scene/tree/scene-tree-menu.service.md).

## Contracts & pitfalls
- The service relies heavily on `this.state.centralView() === 'canvas'` and `this.host.host?.playing === false` for shortcuts to be active.
- If `document.querySelector('editor-menu-stack')` exists, all shortcuts are suppressed, regardless of focus.
- The `ELSEWHERE` list defines hard boundaries; if a new UI element is added that needs to ignore shortcuts, it must be added here.
- The `actionOf` method assumes that if text is selected on the page, `window.getSelection()?.toString()` will accurately reflect the selection for the copy/cut logic.

## Configuration
No configuration.
