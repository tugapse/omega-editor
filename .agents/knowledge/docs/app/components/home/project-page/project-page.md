# ProjectPage (`app/components/home/project-page/project-page.ts`)

This component manages the display, editing, and lifecycle actions (like renaming, duplicating, and deleting) for a single project within the application.

## Look here to
- How to trigger the loading of scenes for a newly selected project?
- Where to find the logic for renaming the project or its scenes?
- What are the available context menu actions for the project or its scenes?
- How to implement inline editing for the project name or description?
- How does the component handle asynchronous scene loading errors?

## Not here
- The definition of `ProjectResponse` or `AssetResponse` models: see `../../../api/models/omega-api.models`.
- The implementation of the `HomeService` methods like `listScenes` or `update`: see `../home.service`.
- The structure of the context menu items: see `../project-dialogs/home-menu`.
- The logic for validating project names: see `../project-names`.

## How it works
### Initializing Project Page State
1. The `constructor` runs, setting up an `effect` that watches the `project` input.
2. When `project().id` changes, the effect checks if it differs from `loadedFor`.
3. If new, it resets editing states (`editingName`, `editingDescription`, `sceneEdit`) and calls `loadScenes()`.

### Loading Scenes
1. `loadScenes()` sets `scenesLoading` to true and `scenesError` to null.
2. It calls `this.home.listScenes(this.project())` to fetch the scene list.
3. On success, `this.scenes` is updated; on failure, `scenesError` is set using `ErrorText.of`.
4. Finally, `scenesLoading` is set to false.

### Project Name Editing Flow
1. `startEditName()` sets `editingName` to true and populates `nameText` from `project().name`.
2. `commitName()` checks if `nameText` differs from `project().name` and validates against `nameError()`.
3. If valid, it calls `this.home.update(this.project(), { name })` and sets `editingName` to false upon success.

### Scene Renaming Flow
1. `startRenameScene(scene)` sets `sceneEdit` to the scene's ID and populates `sceneText` with the current filename.
2. `commitSceneEdit()` checks for validation errors (`sceneError()`) and busy state (`busyScene()`).
3. If renaming, it calls `this.home.renameScene(this.project(), scene, this.sceneText())`.
4. On success, `this.scenes` is updated to reflect the renamed scene, and `home.refresh(this.project())` is called.

### Scene Creation Flow
1. `startNewScene()` sets `sceneEdit` to `'new'` and populates `sceneText` with a default status message.
2. `commitSceneEdit()` detects `edit === 'new'`.
3. It calls `this.home.createScene(this.project(), this.sceneText(), this.scenes())`.
4. On success, the new scene is added to `this.scenes`, and `home.refresh(this.project())` is called.

## Changing it
### Modifying Scene Sorting Logic
1. Update the comparison logic within the `sortedScenes` computed property.
2. Ensure the sorting criteria (last scene status, `updatedAt`, `filename`) align with desired display order.

### Changing Project Menu Options
1. Modify the `projectMenu()` method to include or exclude specific `HomeMenuItem` objects.
2. If adding a new action, implement the corresponding handler in `onMenuPick()` and potentially update the `HomeService` contract.

### Altering Scene Action Behavior
1. Modify the `sceneAction(id, scene)` method to change the outcome of a specific menu item ID (e.g., changing what `id === 'trash'` does).
2. If the action requires backend changes, update the corresponding method in `HomeService` and ensure `home.refresh(this.project())` is called.

## Contracts & pitfalls
- The component relies on `project` input being present and valid for all operations.
- Scene sorting relies on `updatedAt` being present or comparable (using `?? ''` for fallback).
- `commitName()` and `commitDescription()` rely on `this.home.update` returning a truthy value to confirm success before notifying the user.
- Scene editing relies on `busyScene` being set correctly before and after asynchronous operations to prevent concurrent modifications.
- The `sceneFetch` map (`fetchers`) caches fetch functions; if the project ID changes, this cache must be invalidated or the component re-initialized to prevent fetching assets for the wrong project.

## Configuration
No configuration.
