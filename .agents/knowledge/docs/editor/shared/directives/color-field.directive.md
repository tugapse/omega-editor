# ColorFieldDirective (`src/editor/shared/directives/color-field.directive.ts`)

This directive intercepts clicks on `<input type=color>` elements to manage the display and interaction of a custom `ColorPopover` component, ensuring the picker is correctly positioned and handles external dismissal.

## Look here to
- How to force the `ColorPopover` to update its value when the user selects a color.
- Where to modify the logic that closes the picker when the user clicks outside the popover.
- How to ensure the native input fires both `input` and `change` events correctly after selection.
- What events are attached to the document body when the color picker is open.

## Not here
- The definition or implementation of the `ColorPopover` component itself ([../color-popover/color-popover.md](/editor/shared/directives/color-popover/color-popover.md)).
- Global application lifecycle management outside of the directive's scope.

## How it works
### Toggling the Color Picker
1. The directive's host binding `(click)` calls `toggle($event)` when the input is clicked.
2. `toggle` checks if `this.popover` exists; if so, it calls `close()`; otherwise, it calls `open()`.
### Opening the Color Picker
1. `open()` captures the input's owner document (`this.page`).
2. A `ColorPopover` component is created using `createComponent`.
3. The input's current value and bounding rectangle are passed to the popover via `setInput`.
4. Subscriptions are set up: `popover.instance.picked` triggers setting `this.input.value = hex` and dispatching an `'input'` event. `popover.instance.settled` triggers dispatching a `'change'` event.
5. The popover's native element is appended to `this.page.body`, and the view is attached to the application.
6. Event listeners for `pointerdown`, `scroll`, and `keydown` are attached to the page body, and a `resize` listener is attached to `window`.
### Closing the Color Picker
1. `close()` removes all listeners attached in `open()` from the page body and window.
2. It sets `this.popover` to `null` and calls `popover?.destroy()`.
### Dismissal Logic
1. `onOutside` checks if the event target is outside the popover and not the input field itself (or its label), triggering `close()` if true.
2. `onKey` specifically listens for the 'Escape' key press to trigger `close()` and refocus the input.

## Changing it
### Modifying the event dispatching behavior
1. Locate the `send(type: 'input' | 'change'): void` method.
2. Change the `type` argument passed to `this.input.dispatchEvent` to alter which native event is fired.
### Changing the dismissal condition
1. Modify the `onOutside` method.
2. Adjust the condition `!popover?.contains(at) && !(e.type === 'pointerdown' && this.ownsPress(at))` to change when the picker closes upon an external click.
### Altering the key press behavior
1. Modify the `onKey` method.
2. Change the checked key (`e.key !== 'Escape'`) or alter the subsequent actions (e.g., not calling `this.input.focus()`).

## Contracts & pitfalls
- The directive assumes the existence of a `ColorPopover` component that exposes `picked` and `settled` observables.
- The directive relies on `this.input.ownerDocument` being the correct context for appending the popover.
- The `onOutside` logic relies on `ownsPress` correctly identifying clicks on the input or its associated label.
- The `close()` method must be called reliably on component destruction (`ngOnDestroy`) to prevent memory leaks from attached event listeners.

## Configuration
No configuration.
