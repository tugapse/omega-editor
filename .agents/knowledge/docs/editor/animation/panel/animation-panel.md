# AnimationPanel (`src/editor/animation/panel/animation-panel.ts`)

This component renders the Animation tab panel, providing the interface for making and editing clips for a selected entity, and handles keyboard shortcuts for animation control.

## Look here to
- How to hook into keyboard events for animation actions like undo/redo or seeking?
- Where is the logic for mapping specific keyboard keys (like 'space' or 'arrowleft') to `AnimationSession` methods?
- How does the panel initialize and clean up its connection to the animation session?
- What are the components displayed within the panel (e.g., `AnimationToolbar`, `PoseBar`)?

## Not here
- The definition of the `AnimationSession` service or its methods (e.g., `undo()`, `togglePlay()`) ([../animation-session.service.md](editor/animation/panel/animation-session.md)).
- The translation keys used for UI elements (handled by `scoped` from [../i18n/i18n.md](i18n/i18n.md)).
- The specific HTML structure or styling of the panel (defined in `animation-panel.html` and `animation-panel.scss`).

## How it works
### Component Initialization and Cleanup
1. The component initializes by calling `this.session.activate()` in `ngOnInit()`, establishing the panel's connection to the animation session.
2. The component cleans up by calling `this.session.deactivate()` in `ngOnDestroy()`.

### Handling Keyboard Input
1. The `onKey(event)` method is triggered by the host element's `(keydown)` event.
2. It first checks if the target is an input/select element, or if modifier keys (Alt) are pressed, or if `this.session.clip()` is null; if any are true, it returns immediately.
3. It calls `this.actionOf(event)` to determine the corresponding action.
4. If an action is found, `event.preventDefault()` and `event.stopPropagation()` are called, and the returned action function is executed.

### Determining Animation Actions
1. `actionOf(event)` checks for Ctrl/Meta combinations to map keys like 'z' (undo/redo), 'y' (redo), 'c' (copy), and 'v' (paste) to session methods.
2. If no modifier keys are present, it calculates the frame duration (`1 / (s.clip()?.fps ?? 60)`).
3. It uses a `switch` statement on `event.key` to map keys like ' ' (togglePlay), 'k' (addKeys), 'delete' (removeSelected), 'home' (seek to 0), 'end' (seek to duration), and arrow keys (seek forward/backward) to specific session methods.

## Changing it
### Modifying Keyboard Shortcuts
1. Update the logic within `actionOf(event)` to map a new key combination or key to an existing `AnimationSession` method.
2. Ensure the new key mapping respects the existing checks for Ctrl/Meta keys if necessary.
3. If the new action requires specific context (like a specific frame), ensure the necessary data is available on `this.session`.

## Contracts & pitfalls
- The component relies on `this.session.clip()` returning a valid object when attempting to calculate frame timing or seek to duration; if it is null, fallback FPS of 60 is used.
- Keyboard shortcuts are only processed if the target element is not an input or select, and if `this.session.clip()` is defined.
- The `onKey` handler explicitly prevents default and propagation events when an action is successfully mapped.

## Configuration
No configuration.
