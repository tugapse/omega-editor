# PopOutService (`src/editor/shell/pop-out/pop-out.service.ts`)

This service manages the lifecycle of editor windows that are displayed in separate browser windows (pop-outs), allowing them to remain connected to the main editor state.

## Look here to
- How to initiate a new pop-out window for a specific window ID.
- Where to find the logic for maximizing a pop-out window back into the main editor view.
- How to ensure a pop-out window is cleaned up when the main page unloads.
- What happens when a window is closed from the pop-out browser window.

## Not here
- The definition of a window's configuration or its placement within the editor ([editor/shell/window/window.interface.md]).
- The mechanism for displaying transient messages ([editor/shell/toast/toast.service.md]).
- The internationalization keys used for error messages ([i18n/i18n.md]).

## How it works
### Initializing PopOutService
1. The constructor subscribes to `this.windows.windows$` to check if any tracked pop-out IDs still exist in the active window list; if not, it calls `dispose(id)` for stale entries.
2. It subscribes to `this.windows.activeWindowId$` to automatically focus the page of any pop-out window if it becomes the active window.
3. It attaches a listener to `window.addEventListener('pagehide')` to call `dispose(id)` for all tracked pop-outs upon page hiding.

### Opening a PopOut Window
1. `open(id)` checks if the window is already tracked in `this.popOuts`.
2. It retrieves bounds from `this.windows.find(id)` or uses `DEFAULT_SIZE`.
3. It calls `BrowserWindow.open()` to create the external window.
4. If successful, it calls `attach(win, opened, win.place)` to connect the content and tracks the pop-out in `this.popOuts`.
5. It updates the window's place in the editor via `this.windows.place(id, 'popout')`.

### Attaching Content to a PopOut
1. `attach(...)` first calls `this.fill(page, win.title)` to set up the necessary DOM structure (frame and place) inside the pop-out page.
2. It calls `this.contents.show(id, place)` to render the editor content into the pop-out.
3. It conditionally creates a `BareWindow` if `bare` is true, linking its close action to `maximize(id)`.
4. It initializes `StyleMirror` outside of Angular zone and starts `EventRelay` and `SharedFocus`.
5. It sets up a `pagehide` listener that calls `bringBack(id)` within the Angular zone.
6. Finally, it stores the `PopOut` object in `this.popOuts`, defining a `stop` method to clean up listeners, relays, and the window.

### Returning Content to Editor
1. `bringBack(id)` is called when the pop-out page hides.
2. It retrieves the content element using `this.contents.element(id)`.
3. If the element exists, it moves the node back into the main document using `document.adoptNode(element)`.
4. It removes the entry from `this.popOuts`, calls `popOut.stop()`, and updates the window's place via `this.windows.place(id, popOut.from)`.

### Cleaning Up a PopOut
1. `dispose(id)` removes the entry from `this.popOuts`.
2. It calls `popOut?.stop()` to tear down all associated listeners and services.
3. It closes the browser window via `popOut?.page.close()`.

## Changing it
### Changing the default size for new pop-outs
1. Modify the `DEFAULT_SIZE` constant at the top of the file.
2. If the size logic needs to be dynamic based on window metadata, update the logic inside `open(id)` where `DEFAULT_SIZE` is used as a fallback.

### Modifying the content structure inside a pop-out
1. Update the CSS definitions within `private fill(page: Window, title: string)` for `frame` or `place`.
2. If the structure needs to change fundamentally, ensure that `this.contents.show(id, place)` still receives a valid `place` element.

## Contracts & pitfalls
- The `PopOutService` relies on `WindowService` to correctly report the `place` of a window when it is opened, as this determines where it returns to.
- The `attach` method assumes that `this.contents.show(id, place)` successfully renders the content into the provided DOM element.
- The `stop` function within the `PopOut` interface must be called correctly to prevent memory leaks; failure to call it in `dispose` or `bringBack` will leave listeners active.
- The `maximize` function relies on `BrowserWindow.openMaximized(old.page)` succeeding; if it fails, it shows an error via `ToastService`.

## Configuration
No configuration.
