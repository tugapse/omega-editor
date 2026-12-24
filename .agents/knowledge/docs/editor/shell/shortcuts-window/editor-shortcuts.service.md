# EditorShortcutsService (`src/editor/shell/shortcuts-window/editor-shortcuts.service.ts`)

This service manages global keyboard shortcuts for editing operations when the focus is outside specific UI elements like the Scene Tree or panels.

## Look here to
- How to enable or disable global keyboard shortcut listening for the editor.
- What conditions must be met for keyboard shortcuts to fire (e.g., view mode, focused element).
- How to implement a new shortcut binding for non-Ctrl/Meta key combinations.
- Where to find the logic for Ctrl/Meta key shortcuts like Undo/Redo.

## Not here
- The specific entity selection logic: handled by [editor/scene/tree/scene-tree-menu.service.ts](/editor/scene/tree/scene-tree-menu.service.md).
- The definition of what constitutes an editable area: defined in the `ELSEWHERE` constant within this file.
- The state of the central view or editor view mode: queried from [editor/core/editor-state.service.ts](/editor/core/editor-state.service.md) and [editor/core/editor.service.ts](/editor/core/editor.service.md).
- The visibility status of application windows: queried from [editor/shell/shortcuts-window/window.service.ts](/editor/shell/shortcuts-window/window.service.md).

## How it works
### Initializing Listeners
1. `start()` is called to attach the `onKey` handler to the global `document` event listener with capturing phase (`true`).
2. `stop()` is called to remove the `onKey` handler from the global `document` event listener.

### Processing a Key Event
1. `onKey` is triggered by a `keydown` event.
2. It immediately returns if `event.defaultPrevented` is true, if `event.altKey` is set, or if `applies(event.target)` returns false.
3. `actionOf(event)` is called to determine the corresponding action function.
4. If an `action` is found, `event.preventDefault()` and `event.stopPropagation()` are called, and the action is executed only if `!event.repeat`.

### Determining Applicability (`applies`)
1. The event is rejected if `this.state.centralView()` is not `'canvas'`, if `this.host.host?.playing` is true, or if `this.editor.viewMode()` is `'game'`.
2. The event is rejected if an element matching `editor-menu-stack` is present in the document.
3. The event is rejected if `this.editor.terrainTool.value` is set.
4. The event is rejected if the target is `document.body` and `this.windows.hasVisible` is true.
5. The event is accepted only if the target is not an element whose closest ancestor matches any selector in `ELSEWHERE`.

### Mapping Key to Action (`actionOf`)
1. If no Ctrl/Meta keys are pressed, the logic checks for Shift key presence or if no entities are selected.
2. Specific non-Ctrl/Meta keys (`delete`, `f2`) are mapped to actions based on selection or the primary entity.
3. If Ctrl/Meta keys are pressed, the logic checks for 'z' (Undo/Redo) or specific mapped keys ('y', 'c', 'x', 'v', 'd') to execute corresponding actions on selected or primary entities.

## Changing it
### Modifying the list of excluded elements
1. Update the `ELSEWHERE` array constant to include or remove specific CSS selectors that should ignore shortcuts.
2. Ensure that any new UI component that should ignore shortcuts is added to this list.

### Changing the behavior for Ctrl+Z / Ctrl+Y
1. Modify the logic within `actionOf` for the 'z' key press.
2. If changing the behavior, verify that `event.shiftKey` handling remains consistent for Undo/Redo.

## Contracts & pitfalls
- Shortcuts are only active when `this.state.centralView()` is `'canvas'` and `this.editor.viewMode()` is not `'game'`.
- Shortcuts are suppressed if any element matching selectors in `ELSEWHERE` has focus.
- The `onKey` handler is set to capture phase (`true`), meaning it runs before target handlers, which is critical for interception.
- The logic for 'c' (copy) requires checking if text is selected via `window.getSelection()?.toString()` to differentiate between entity selection and text selection.

## Configuration
No configuration.
