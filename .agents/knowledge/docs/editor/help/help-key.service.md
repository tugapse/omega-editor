# HelpKey (`editor/help/help-key.service.ts`)

This service manages the global keyboard event listener, specifically intercepting the F1 key press to trigger help documentation based on the current focus.

## Look here to
- change which key combination triggers the help guide (currently F1 only)
- modify how the service determines the element under the pointer for help context
- alter the logic for opening the help guide (in-editor vs. new tab)
- adjust the filtering logic to ignore events originating from the Monaco editor instance

## Not here
- The definition of the help pages themselves: found in [editor/help/help-topics.md](/editor/help/help-topics.md).
- The core logic for opening the guide within the editor context: handled by [editor/help/editor-guide.service.ts](/editor/help/editor-guide.service.ts).

## How it works
### Listening for F1 Key
1. `listen()` registers a global `keydown` event listener on `document`.
2. The callback `press(event)` executes upon keydown.
3. It immediately returns if the key is not 'F1' or if modifier keys (Ctrl, Alt, Meta, Shift) are pressed.
4. It checks if the target element is inside a `.monaco-editor` and returns early if true.
5. It prevents the default browser action (`event.preventDefault()`) and ignores repeated key events (`event.repeat`).
6. It determines the relevant help page using `helpPageAt(HelpKey.underPointer(...))` or `helpPageAt(target)`.
7. It checks for the presence of `<app-editor>` in the document.
8. If `<app-editor>` exists, `this.guide.open(page)` is called; otherwise, `this.guide.openInTab(page)` is called.

## Changing it
### Changing the Key Trigger
1. Modify the check inside `press(event)` to accept a different key string instead of `'F1'`.
2. If changing the key requires modifier key support, update the condition `event.key !== 'F1' || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey`.

### Changing the Editor Focus Exclusion
1. Modify the check `if (target?.closest?.('.monaco-editor')) return;` to target a different selector for excluding Monaco editor events.

## Contracts & pitfalls
- The service relies on `helpPageAt` from [editor/help/help-topics.md](/editor/help/help-topics.md) to successfully resolve a `page` object.
- The logic for opening the guide depends on the presence of the `<app-editor>` element in the DOM.
- `underPointer` relies on `querySelectorAll(':hover')` to find the last hovered element; this behavior is specific to the current DOM state.

## Configuration
No configuration.
