# EditorShortcutsService (`src/editor/shell/shortcuts-window/editor-shortcuts.service.ts`)

This service manages global keyboard shortcuts for editing actions when the focus is on the viewport or general editor areas, outside of specific panel contexts.

## Look here to
- How to enable or disable global keyboard listening for editor shortcuts.
- What conditions must be met for a key press to trigger an editor action (e.g., viewport focus, no open menus).
- How to map specific keyboard events (like Ctrl+Z or F2) to scene tree actions.
- Where to find the list of DOM elements that should ignore these shortcuts (`ELSEWHERE`).

## Not here
- The specific logic for entity selection or primary entity retrieval: handled by [editor/scene/tree/scene-tree-menu.service.md](/editor/scene/tree/scene-tree-menu.service.md).
- The definition of the central view state: managed by [editor/core/editor-state.service.md](/editor/core/editor-state.service.md).
- The implementation of the editor's view mode logic: found in [editor/core/editor.service.md](/editor/core/editor.service.md).

## How it works
### Starting Shortcut Listening
1. `start()` is called, which attaches the `onKey` handler to the global `document` element using `keydown` with capture phase (`true`).
### Stopping Shortcut Listening
1. `stop()` is called, which removes the `onKey` handler from the global `document`.
### Processing a Key Event
1. `onKey` is triggered on a `keydown` event.
2. It immediately returns if `event.defaultPrevented` is true, if `event.altKey` is pressed, or if the target does not satisfy the `applies` check.
3. `actionOf` is called to determine the corresponding action based on the event key and modifiers.
4. If an `action` is found, `event.preventDefault()` and `event.stopPropagation()` are called, and the action is executed, unless the event is a repeat.

## Changing it
### Modifying the list of ignored elements
1. Update the `ELSEWHERE` array constant in `src/editor/shell/shortcuts-window/editor-shortcuts.service.ts` to include or exclude specific DOM selectors.
2. Verify that any related components relying on this list are correctly updated if the selectors change meaning.
### Changing a specific key binding (e.g., 'd' for duplicate)
1. Modify the `actionOf` method in `src/editor/shell/shortcuts-window/editor-shortcuts.service.ts` to change the key check or the returned action function for the desired key.
2. Ensure the logic correctly handles the `selected` entities retrieved from `SceneTreeMenuService`.

## Contracts & pitfalls
- The `applies` method enforces strict conditions: shortcuts only fire if `state.centralView()` is 'canvas', `host.host?.playing` is false, `editor.viewMode()` is not 'game', no 'editor-menu-stack' is present, and the editor's terrain tool is inactive.
- If `target === document.body` and `windows.count` is greater than zero, shortcuts are suppressed to allow window-specific controls.
- The logic for copy/cut/paste relies on checking `window.getSelection()?.toString()` when the key is 'c' to differentiate between text selection and entity selection.
- The `onKey` handler uses capture phase (`true`), meaning it runs before other listeners on the target element.

## Configuration
No configuration.
