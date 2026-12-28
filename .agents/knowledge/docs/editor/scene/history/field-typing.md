# FieldTyping (`editor/scene/history/field-typing.ts`)

This file provides static utilities to detect which HTML element currently has focus and is accepting text input within the application's editor context.

## Look here to
- How to programmatically check if an element is currently being typed into?
- Where is the global listener setup for tracking text input fields?
- How to stop monitoring text input fields after a specific event?

## Not here
- Logic for managing the history state itself (this file only detects the current input focus).
- Definitions for specific editor components (e.g., Monaco editor instances).

## How it works
### Detecting the focused text field
1. `FieldTyping.field` is accessed, which checks `document.activeElement`.
2. It verifies if the active element matches the selector defined in the `TEXT` constant.
3. If it matches, the element is returned; otherwise, `null` is returned.

### Monitoring input activity
1. `FieldTyping.watch()` is called, which sets up three global event listeners on `window`: 'input', 'change', and 'focusout'.
2. The 'input' listener sets `FieldTyping.typed` to the event target element.
3. The 'change', 'focusout' listeners set `FieldTyping.typed` to `null`.
4. The returned cleanup function removes all three listeners and resets `FieldTyping.typed` to `null`.

## Changing it
### Adjusting which elements count as text fields
1. Modify the `TEXT` constant string to include or exclude specific CSS selectors.
2. Ensure the new selectors correctly target elements where text input is relevant.

## Contracts & pitfalls
- The `TEXT` constant defines the scope of what is considered a text field; any element not matching this selector will not be tracked by `FieldTyping.field`.
- `FieldTyping.active` relies on `FieldTyping.typed` being set *and* the focused element matching the typed element.
- The `watch()` method uses capturing listeners (`true`) for 'input', 'change', and 'focusout', which dictates the order of event processing.

## Configuration
No configuration.
