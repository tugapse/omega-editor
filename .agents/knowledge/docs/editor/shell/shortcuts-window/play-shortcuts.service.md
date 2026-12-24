# PlayShortcutsService (`src/editor/shell/shortcuts-window/play-shortcuts.service.ts`)

This service manages global keyboard shortcuts (Ctrl+P and Ctrl+O) for playing, pausing, and stopping the editor scene across the application.

## Look here to
- How to trigger scene playback/pausing using keyboard shortcuts.
- Where to find the logic for handling Ctrl+P and Ctrl+O key events.
- What conditions must be met for the shortcuts to be active (e.g., editor visibility).
- How to programmatically start or stop listening for these global key events.

## Not here
- The definition of the scene object itself: managed by [editor/core/editor.service.md](/editor/core/editor.service.md).
- The current view state of the editor: managed by [editor/core/editor-state.service.md](/editor/core/editor-state.service.md).
- The state of the host/game instance: managed by [editor/core/editor-host.service.md](/editor/core/editor-host.service.md).

## How it works
### Starting Key Listener
1. Call `start()`: Attaches the `onKey` listener to the global `document` object with capturing phase (`true`).
### Stopping Key Listener
1. Call `stop()`: Removes the `onKey` listener from the global `document` object with capturing phase (`true`).
### Handling Key Press
1. `onKey` is triggered on any `keydown` event.
2. It immediately returns if the event was prevented, or if Ctrl/Meta is missing, or if Alt/Shift is present.
3. It checks if the pressed key is 'p' or 'o', and if the event target is within the editor context via `applies()`.
4. If the key is 'p', `playOrPause()` is called.
5. If the key is 'o' and the host is playing, `editor.requestSceneStop(this.editor.scene)` is called.
6. The event is prevented and stopped propagation.
### Toggling Play/Pause
1. `playOrPause()` retrieves the scene and checks the host's playing/paused state.
2. If the host is playing and not paused, `editor.requestScenePause(scene)` is called.
3. Otherwise, `editor.requestScenePlay(scene)` is called.

## Changing it
### Modifying shortcut keys
1. Change the key checks within `onKey` (e.g., changing `'p'` or `'o'`).
2. Ensure the new key still satisfies the `(event.ctrlKey || event.metaKey)` requirement.
### Changing context requirements for shortcut activation
1. Modify the `applies()` method logic.
2. If changing the required view state, update checks against `this.state.centralView()` or the DOM query selector for `app-editor`.

## Contracts & pitfalls
- The listener must be explicitly started via `start()` and stopped via `stop()` to manage global event subscription lifecycle.
- `onKey` relies on `event.defaultPrevented` and `event.stopPropagation()` to ensure the shortcut is handled exclusively by this service.
- `applies()` strictly requires `this.state.centralView() === 'canvas'` and the presence of `<app-editor>` in the DOM to function.
- The logic for `playOrPause` assumes `this.host.host` exists when checking `playing` and `isPaused`.

## Configuration
No configuration.
