# ProjectPage (`app/components/home/project-page/project-page.ts`)

This component manages the view and interactions for a single project, handling the display, editing, and lifecycle of its associated scenes.

## Look here to
- How to trigger the loading of scenes for a specific project ID
- Where to modify the logic for renaming the project name or description
- How to implement the workflow for creating a new scene or renaming an existing one
- Where to hook into the menu actions (e.g., duplicate, export, archive) for a project
- How to fetch scene thumbnails using `AssetService`
- Where to adjust the sorting logic for displayed scenes

## Not here
- The definition of `ProjectResponse` or `AssetResponse` models ([app/components/home/project-page/project-page.ts](/app/components/home/project-page/project-page.md) relies on these types).
- The implementation of project or scene manipulation logic (e.g., `update`, `duplicate`) is handled by `HomeService` ([app/components/home/project-page/project-page.ts](/app/components/home/project-page/project-page.md)).
- The UI/UX for displaying the project menu is handled by `HomeMenu` ([app/components/home/project-page/project-page.ts](/app/components/home/project-page/project-page.md)).

## How it works
### Initializing Project View
1. The component initializes, setting up internal state signals for project editing (name/description) and scene management.
2. An `effect` runs upon component initialization, monitoring the `project()` input.
3. If the `project().id` changes from the previously loaded ID (`loadedFor`), the component resets editing states and calls `loadScenes()` to fetch the current scene list via `home.listScenes(this.project())`.

### Loading Scenes
1. `loadScenes()` sets `scenesLoading` to true and `scenesError` to null.
2. It calls `this.home.listScenes(this.project())`.
3. On success, `this.scenes` is updated with the returned list; on failure, `scenesError` is set using `errorMessage`.
4. `scenesLoading` is set to false in the `finally` block.

### Committing Project Name Change
1. `startEditName()` populates `nameText` with `project().name` and sets `editingName` to true, focusing the input element.
2. `commitName()` checks if the name has changed and if `nameError()` is false.
3. If valid, it calls `this.home.update(this.project(), { name })` and notifies success.

### Committing Scene Rename
1. `startRenameScene(scene)` sets `sceneEdit` to the scene's ID and populates `sceneText` with the scene's display name.
2. `commitSceneEdit()` checks if editing is active and if the scene exists.
3. If renaming, it calls `this.home.renameScene(this.project(), scene, this.sceneText())`.
4. On success, `this.scenes` is updated by mapping the old list to replace the renamed scene, and `home.refresh(this.project())` is called.

## Changing it
### Modifying Scene Loading Behavior
1. Change the logic inside `loadScenes()` to handle different API endpoints or parameters for scene retrieval.
2. Ensure `this.home.listScenes()` is called with the correct `this.project()` instance.
3. Update error handling logic within `loadScenes()` if the expected error structure changes.

### Changing Project Menu Actions
1. Modify `projectMenu()` to include or exclude specific menu items.
2. If adding a new action, implement the corresponding handler in `onMenuPick()` (e.g., adding a new `else if` block).
3. Ensure the new action calls the appropriate method on `this.home` (e.g., `this.home.exportZip(this.project())`).

### Customizing Scene Thumbnail Fetching
1. Modify `sceneFetch(sceneId)` to change the underlying service call.
2. Change the line `f = () => this.assets.getThumbnail(this.project().id, sceneId);` to use a different method on `AssetService`.
3. If caching logic needs adjustment, modify how `this.fetchers` is populated or checked.

## Contracts & pitfalls
- The component relies on `project()` input being present and valid for all operations.
- Scene sorting (`sortedScenes`) strictly prioritizes the `lastSceneId` before falling back to `updatedAt` then `filename`.
- Scene renaming requires the new name to pass validation against all *other* scenes in the project, as checked by `sceneError()`.
- Changes to the structure of `ProjectResponse` or `AssetResponse` will break computed properties like `archived` or `lastSceneId`.
- `commitSceneEdit()` uses `busyScene` to prevent concurrent edits, which must be respected by external callers.

## Configuration
No configuration.
