# BrowserWindow (`src/editor/shell/pop-out/browser-window.ts`)

This file provides static methods to open specialized browser windows, including Picture-in-Picture windows and standard popups, for displaying content alongside the main application interface.

## Look here to
- How to open a Picture-in-Picture (PIP) window if available.
- How to open a standard, non-PIP popup window.
- How to open a popup window maximized to the screen dimensions of a specific window.
- What the `OpenedWindow` structure contains when a window is successfully opened.

## Not here
- Logic for handling the content loaded into the opened window.
- Details on the browser's specific security requirements for opening windows.

## How it works
### Opening a PIP window or standard popup
1. Check if `documentPictureInPicture` exists on the global `window` object and if its `window` property is null.
2. If PIP is available and not active, attempt to call `pip.requestWindow({ width, height })` within a try/catch block.
3. If `requestWindow` succeeds, return an `OpenedWindow` with `bare: true`.
4. If `requestWindow` throws an error (implying it's not allowed in the current context), proceed to the fallback.
5. Fallback: Call `window.open('', '_blank', \`popup,width=${width},height=${height}\`)` to open a standard popup.
6. Return the result, setting `bare: false` if a standard popup was opened.

### Opening a maximized popup
1. Access the screen dimensions (`availWidth`, `availHeight`, `availLeft`, `availTop`) from the `from.screen` object of the provided `Window`.
2. Call `from.open('', '_blank', \`popup,left=${availLeft},top=${availTop},width=${availWidth},height=${availHeight}\`)` to open the maximized popup.

## Changing it
### Modifying PIP window opening behavior
1. Change the logic within `BrowserWindow.open` to alter the conditions under which `pip.requestWindow` is called.
2. If changing the fallback behavior, modify the arguments passed to `window.open` when the PIP request fails.

### Altering maximized popup dimensions
1. Modify `BrowserWindow.openMaximized` to use different screen properties or parameters when calling `from.open`.

## Contracts & pitfalls
- `BrowserWindow.open` relies on the presence and functionality of `documentPictureInPicture` on the global `window` object.
- The PIP window opening is conditional: it only succeeds if the browser allows it; otherwise, it falls back to a standard popup.
- `BrowserWindow.openMaximized` requires the input `from` window to have a `screen` property conforming to `Screen & { availLeft?: number; availTop?: number }`.
- The `bare` flag in `OpenedWindow` distinguishes between a PIP window (`true`) and a standard popup (`false`).

## Configuration
No configuration.
