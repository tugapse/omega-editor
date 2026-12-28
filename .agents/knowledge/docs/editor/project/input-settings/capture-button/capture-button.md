# CaptureButton (`src/editor/project/input-settings/capture-button/capture-button.ts`)

This component renders a button that waits for a specific input event (key, controller, or any) and emits the captured binding upon detection.

## Look here to
- How do I change which input types the button listens for (key, controller, mouse)?
- Where is the logic to stop listening for input when the button is clicked again?
- How can I modify the UI displayed while the button is waiting for input?
- What is the lifecycle hook used to ensure input capture is cancelled when the component is destroyed?

## Not here
- The definition of `InputBinding`: found in [runtime/input-settings.md](/runtime/input-settings.md).
- The internationalization translation functions: provided by [i18n/i18n.md](/i18n/i18n.md).
- The specific implementation of input capture: handled by `InputCapture` (which is imported but not defined here).

## How it works
### Toggling Input Capture
1. The `toggle()` method is called when the button is clicked.
2. It first checks if `this.capture` exists; if so, it calls `this.capture.cancel()` to stop any active capture.
3. If no capture is active, `this.waiting` is set to `true`.
4. A new `InputCapture` instance is created, configured based on the `this.of` input (`'key'`, `'controller'`, or `'any'`).
5. The `InputCapture` constructor's callback is set up: when an input binding is received, `this.capture` is nulled, `this.waiting` is set to `false`, and `this.captured.emit(binding)` fires the event.

### Component Destruction Cleanup
1. The constructor injects `DestroyRef` and registers a callback to run on component destruction.
2. This callback ensures that if `this.capture` is active, `this.capture.cancel()` is called.

## Changing it
### Changing Input Listening Behavior
1. Modify the `this.of` input binding on the component instance to change the required input type (`'key'`, `'controller'`, or `'any'`).
2. Adjust the logic inside `toggle()` where the `InputCapture` is instantiated to change the boolean flags passed to the `InputCapture` constructor (e.g., changing `keyboard: any || of === 'key'`).

### Modifying the UI State
1. Update the `template` string within the `@Component` decorator to change the displayed text or classes when `waiting()` is true or false.
2. Update the `styleUrls` array to point to different CSS files if visual changes are required.

## Contracts & pitfalls
- The `InputCapture` instance must be correctly cancelled upon component destruction via the `DestroyRef` hook to prevent memory leaks.
- The `this.of` input must be provided (`input.required<CaptureOf>()`) for the component to function correctly.
- The `captured` output relies on the `InputCapture` successfully emitting a non-null `InputBinding`.

## Configuration
No configuration.
