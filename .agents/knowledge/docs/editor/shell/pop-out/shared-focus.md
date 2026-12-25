# SharedFocus (`editor/shell/pop-out/shared-focus.ts`)

This class overrides the document's `activeElement` property to ensure that focus events and shortcuts are correctly reported across multiple browser windows associated with the editor.

## Look here to
- How to make `document.activeElement` reflect focus across multiple editor windows?
- Where is the mechanism to start tracking focus across multiple pages?
- How do I stop tracking focus for a specific browser window?
- How is the original `activeElement` behavior restored when all pages are removed?

## Not here
- Specific editor shortcuts or key bindings: These are handled elsewhere.
- The definition of `Window` or `Document` objects: These are standard browser APIs.

## How it works
### Installing Shared Focus
1. `SharedFocus.with(page: Window)` is called to begin tracking focus for a given `page`.
2. If `SharedFocus.pages` is empty, `SharedFocus.install()` is called, which uses `Object.defineProperty` to override `document.activeElement`.
3. The custom getter for `document.activeElement` is defined to find the first page in `SharedFocus.pages` that has focus (`page.document.hasFocus()`).
4. If a focused page is found, its `document.activeElement` is returned; otherwise, the original getter (`own.call(document)`) is executed.
### Stopping Shared Focus
1. The function returned by `SharedFocus.with(page)` is executed.
2. The `page` is removed from `SharedFocus.pages`.
3. If `SharedFocus.pages` becomes empty, the custom `activeElement` property is deleted from `document` to restore native behavior.

## Changing it
### Modifying the focus detection logic
1. Update the logic inside the getter defined in `SharedFocus.install()` to change how the focused page is selected (e.g., change `find` to `findLast`).
2. Ensure the fallback logic (`own.call(document)`) remains available if no pages are tracked.

## Contracts & pitfalls
- The mechanism relies on `Object.getOwnPropertyDescriptor(Document.prototype, 'activeElement')` existing and having a getter (`!.get!`) to function correctly.
- The custom getter relies on `page.document.hasFocus()` being the authoritative check for focus on a specific page.
- Deleting `document.activeElement` when `SharedFocus.pages` is empty is crucial for restoring native browser behavior.

## Configuration
No configuration.
