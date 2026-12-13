# HomeService (`app/components/home/home.service.ts`)

This service manages the state, loading, and core operations for the projects hub, handling project listing, filtering, creation, and scene management.

## Look here to
- How do I change the default sorting or view mode for the projects hub?
- Where is the logic to create a new project from a template?
- How can I implement logic to handle project duplication or exporting?
- What is the flow for opening a project in the editor, considering saved states?
- How do I modify the logic for creating a new scene within a project?

## Not here
- The API contracts for listing/updating projects are defined in `ProjectService` ([app/components/home/home.service.ts](/app/components/home/home.service.md)).
- The definition of asset types is in `AssetTypes` ([editor/models/asset-types.md](/editor/models/asset-types.md)).
- The logic for generating a default scene structure is in `default-scene` ([editor/scene/default-scene.md](/editor/scene/default-scene.md)).
- Internationalization functions are provided by `i18n` ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Loading Projects
1. `load()` is called: `loading` is set to true.
2. `projectsApi.listProjects()` is called via `firstValueFrom`.
3. On success, `projects` signal is updated with the returned array.
4. On failure, `loadError` is set using `errorMessage` and the translation from `tr('status.load_failed')`.
5. `loading` is set to false in `finally`.

### Creating a Project
1. `create(name, template, description)` is called.
2. `projectsApi.createProject` is called via `firstValueFrom` with trimmed inputs.
3. On success, the new `project` is appended to the `projects` signal.
4. `notify` is called to show a success message.

### Updating a Project
1. `update(project, changes)` is called.
2. `projectsApi.updateProject` is called via `firstValueFrom`, ensuring the name is trimmed.
3. On success, `replace` is called to update the specific project in the `projects` signal.
4. On failure, `fail` is called, which triggers `notify` with an error message.

### Opening in Editor
1. `openInEditor(project)` is called.
2. `listScenes(project)` is called to fetch all scenes for the project.
3. `sceneToOpen(project, scenes)` is called to determine the target scene.
4. If `sceneToOpen` returns null, `createScene` is called to generate a default scene.
5. `openScene` is called with the determined scene ID.

### Scene Creation
1. `createScene(project, name, existing)` is called.
2. `freeCopyName` and `folderOf` are used to determine a unique file name.
3. `createDefaultScene` generates the scene object.
4. A `File` blob is created from the JSON object.
5. `assets.uploadAsset` is called to save the scene to the `/Scenes` folder.

## Changing it
### Modifying Project Filtering/Sorting Logic
1. Update the logic within `sortProjects` or `filterProjects` in `./home-utils`.
2. If the filtering/sorting logic relies on new data, ensure `load()` is called to refresh `this.projects()`.
3. If the change affects persistence, verify `savePrefs()` correctly handles the new state in `HomePrefs`.

### Changing Project Creation Behavior
1. Modify the input validation or data transformation within `create()` before calling `projectsApi.createProject`.
2. If the template structure changes, update the expected input for the `template` parameter.
3. Ensure the success notification text in `notify` aligns with the new creation flow.

## Contracts & pitfalls
- The `projects` signal must be kept in sync with the state returned by `projectsApi.listProjects()` via `load()` or `replace()`.
- Changes to `ProjectResponse` structure must be mirrored in how `replace()` merges data.
- `setArchived` relies on `update()` succeeding; if `update()` fails, the UI state (archived status) will not change, but the service will notify failure.
- The `openInEditor` flow assumes `sceneToOpen` correctly handles the fallback to creating a new scene if no previous scene is found.
- `localStorage` usage in `readPrefs` and `savePrefs` is susceptible to browser storage limits or security restrictions.

## Configuration
No configuration.
