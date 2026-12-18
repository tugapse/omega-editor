# ProjectPage (`src/app/components/home/project-page/project-page.ts`)

This component manages the display, editing, and lifecycle actions for a single project, including its associated scenes, within the home view.

## Look here to
- How to trigger the loading of scenes for a newly selected project?
- Where to modify the logic for renaming or creating a scene?
- How to change the menu items displayed for the entire project vs. a specific scene?
- What controls the validation when updating the project name or description?
- How to implement a custom action when a context menu item is picked?

## Not here
- The definition of `ProjectResponse` or `AssetResponse` structures ([app/api/models/omega-api.models.md](app/api/models/omega-api.models.md)).
- The specific implementation of backend operations like `home.update` or `home.duplicate` ([app/services/home.service.md](app/services/home.service.md)).
- The structure of the context menu items themselves ([app/components/home/project-dialogs/home-menu.md](app/components/home/project-dialogs/home-menu.md)).

## How it works
### Project Initialization and Scene Loading
1. The component initializes, and the `constructor` effect monitors changes to `this.project().id`.
2. When the project ID changes and is different from `this.loadedFor`, the component resets editing states and calls `this.loadScenes()`.
3. `loadScenes()` sets `scenesLoading` to true, calls `this.home.listScenes(this.project())`, and updates `this.scenes` upon success, or sets `scenesError` on failure.

### Project Name Editing Flow
1. User calls `startEditName()`, setting `editingName` to true and populating `nameText` with `project().name`.
2. User calls `commitName()`, which validates the new name using `ProjectNames.projectError`.
3. If valid, `this.home.update(this.project(), { name })` is called, and `editingName` is set to false.

### Scene Renaming/Creation Flow
1. User initiates editing via `startNewScene()` or `startRenameScene()`, setting `sceneEdit` to 'new' or the scene ID, and populating `sceneText`.
2. User calls `commitSceneEdit()`, which checks `busyScene`.
3. If 'new', `this.home.createScene()` is called; the result is added to `this.scenes`, and `home.refresh()` is called.
4. If renaming, `this.home.renameScene()` is called; the corresponding scene in `this.scenes` is updated, and `home.refresh()` is called.
5. On success, `sceneEdit` and `busyScene` are cleared.

### Context Menu Action Flow
1. `openProjectMenu()` or `openSceneMenu()` sets the `this.menu` signal with the appropriate kind and coordinates.
2. User selects an action, triggering `onMenuPick(id)`.
3. If `m.kind` is 'project', specific methods like `startEditName()` or `duplicateProject()` are called based on `id`.
4. If `m.kind` is 'scene', `sceneAction(id, m.scene)` is called, which delegates to specific scene handlers like `trashScene()` or `startRenameScene()`.

## Changing it
### Modifying Scene Sorting Logic
1. Update the comparison logic within the `sortedScenes` computed property.
2. Ensure that any changes to the sorting criteria are reflected in the UI rendering logic that consumes `sortedScenes`.

### Changing Project Update Behavior
1. Modify the validation logic within `commitName()` by altering the call to `this.nameError()`.
2. If the backend update needs different data, modify the payload passed to `this.home.update(this.project(), { name })` in `commitName()` or `commitDescription()`.

### Adding a New Project Menu Action
1. Add a new entry to the array returned by `projectMenu()` defining the new action's `id` and label.
2. Implement the corresponding logic inside the `if (m.kind === 'project')` block within `onMenuPick(id)` to call the necessary service method.

## Contracts & pitfalls
- The component relies on `this.project()` being available and non-null when `loadScenes()` is called, as it uses `this.project().id`.
- Scene editing (`commitSceneEdit`) will fail if `this.busyScene()` is already set, preventing concurrent edits.
- The `sortedScenes` computed property relies on `updatedAt` being present or comparable strings for correct sorting.
- `onMenuPick` assumes that if `m.kind` is 'scene', `m.scene` contains the necessary `AssetResponse` object for `sceneAction`.

## Configuration
No configuration.
