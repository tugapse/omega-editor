# CubemapWindow (`src/editor/cubemap/cubemap-window.ts`)

This component manages the display, loading, editing, and saving lifecycle of a single cubemap file within the editor window.

## Look here to
- How to open or bring the `CubemapWindow` to the front using `CubemapWindow.open`.
- Where to modify the logic for determining if the window can be closed (`canClose`).
- How to trigger a save operation, including handling the 'saving' status.
- Where to implement the logic for loading image data from a URI into the cubemap state.
- How to handle user input, specifically Ctrl+S or Cmd+S, to trigger saving.

## Not here
- The definition of the cubemap file structure or sides: defined in `omega-game-engine`.
- The core logic for file persistence: handled by `CubemapFilesService` ([./cubemap-files.service.md](/src/editor/cubemap/cubemap-files.service.md)).
- The window management system: handled by `WindowService` ([editor/shell/window/window.service.md](/src/editor/shell/window/window.service.md)).

## How it works
### Initialization Flow
1. `ngOnInit` is called.
2. `this.files.load(this.projectId(), this.file())` is called to fetch the cubemap images.
3. Upon success, `this.images` is set, `this.saved` is calculated using `CubemapFile.write(images)`, and `this.status` is set to 'ready'.
4. For every loaded URI, `this.show(uri)` is called to load the image object URL.
5. If loading fails, `this.status` is set to 'failed'.

### Saving Flow
1. The `onKey` handler triggers `this.save()` upon Ctrl/Cmd+S.
2. `this.save()` checks if `this.status()` is 'ready'.
3. `this.status` is set to 'saving'.
4. `this.files.save(this.projectId(), this.file(), images)` is called.
5. On success, `this.saved` is updated, and `this.status` reverts to 'ready'.
6. On failure, `this.failed` is set, and `this.status` reverts to 'ready'.

### Image Loading Flow
1. `this.show(uri)` is called to load an image URI.
2. It checks `this.asked` to prevent duplicate loading.
3. `URL.createObjectURL(await this.files.image(this.projectId(), uri))` is executed to get the object URL.
4. If successful, the URL is stored in `this.urls`, and the image is displayed via `this.view()?.lookAt(side)`.
5. If loading fails, the URI is removed from `this.asked`.

## Changing it
### Modifying the save trigger keybinding
1. Update the `host` binding in `@Component` decorator to change the key combination or event listener.
2. Ensure `event.preventDefault()` and `event.stopPropagation()` are still called within `onKey`.

### Changing the initial loading behavior
1. Modify the logic inside `ngOnInit` to handle initial state differently (e.g., setting status to 'pending' instead of 'loading').
2. If changing the initial state, ensure `this.saved.set(...)` is called correctly before setting the final status.

## Contracts & pitfalls
- The `CubemapWindow` relies on `CubemapFile.write(images)` to accurately determine the saved state; any change to this function's output format will break `this.dirty()`.
- `canClose()` relies on `confirm()` for user interaction; this behavior must be preserved if the window lifecycle is altered.
- Image URLs created via `URL.createObjectURL` must be revoked in `ngOnDestroy` or when the window closes to prevent memory leaks.
- The `this.view()?.lookAt(side)` call assumes `CubemapView` is available and correctly implemented to handle side selection.

## Configuration
No configuration.
