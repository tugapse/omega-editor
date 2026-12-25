# AnimationPanel (`editor/animation/panel/animation-panel.ts`)

This component renders the Animation tab panel, providing the UI for making and editing clips for a selected entity, and handles keyboard shortcuts for animation control.

## Look here to
- How to implement keyboard shortcuts for undo/redo, copy, paste, or play/stop within the animation panel?
- Where is the logic to handle keyboard events for seeking or frame navigation in the animation session?
- How to ensure the animation panel correctly activates and deactivates its session lifecycle?
- What components are responsible for displaying the timeline and pose data within this panel?

## Not here
- The definition of animation session state management: handled by `AnimationSession` ([editor/animation/panel/animation-session.service.md]).
- The translation keys used for UI elements: managed via `scoped` from `i18n` ([i18n/i18n.md]).
- The specific rendering logic for the timeline or pose bar: handled by `AnimationTimeline` and `PoseBar` respectively.

## How it works
### Component Initialization Flow
1. The component initializes (`ngOnInit`), calling `this.session.activate()` to begin tracking animation state.
2. The component listens for keyboard events via the `host` binding (`(keydown)`).
3. If a key event occurs, `onKey(event)` checks if the target is an input/select or if modifier keys are held, and if the `AnimationSession` has a clip.
4. If valid, `actionOf(event)` determines the corresponding action (e.g., `undo`, `togglePlay`).
5. If an action is found, `event.preventDefault()` and `event.stopPropagation()` are called, and the returned action function is executed.
6. The component cleans up its session (`ngOnDestroy`) by calling `this.session.deactivate()`.

### Keyboard Action Mapping Flow
1. `actionOf(event)` checks for Ctrl/Meta key combinations to map to standard editor actions (undo, redo, copy, paste).
2. If no modifier keys are present, it calculates the frame duration (`1 / (s.clip()?.fps ?? 60)`).
3. A `switch` statement maps specific keys (like ' ', 'k', 'delete', arrow keys) to calls on the `AnimationSession` (e.g., `s.togglePlay()`, `s.seekKey(-1)`).

## Changing it
### Modifying Keyboard Shortcuts
1. Update the logic within `actionOf` to map a new key combination or key to a desired `AnimationSession` method call.
2. Ensure the new action correctly handles the `event.preventDefault()` and `event.stopPropagation()` calls within `onKey`.

## Contracts & pitfalls
- The component relies on `AnimationSession` having a valid `clip()` method returning an object with `fps` and `duration` when keyboard shortcuts are evaluated.
- The `onKey` handler explicitly ignores events originating from `<input>` or `<select>` elements, which must be respected if those elements need custom key handling.
- The default FPS used when `s.clip()?.fps` is null is 60.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must be managed through the injected `AnimationSession`.

## Configuration
No configuration.
