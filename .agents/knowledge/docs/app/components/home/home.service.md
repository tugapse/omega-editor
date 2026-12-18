# HomeService (`src/app/components/home/home.service.ts`)

This service manages the state and business logic for the projects hub, handling project listing, filtering, saving user preferences, and orchestrating API interactions for project and scene management.

## Look here to
- How do I change the logic for filtering or sorting the displayed projects in `visible`?
- Where should I modify the process for creating a new project via the API?
- How can I implement a custom action when a user clicks 'Duplicate' on a project?
- What is the flow for opening a project in the editor, including scene selection?
- How do I hook into the process when a project is imported from a ZIP file?
- Where is the logic for setting the start scene for a project located?

## Not here
- The specific structure of a project or asset is defined in models like `ProjectResponse` and `AssetResponse` (from `../../api/models/omega-api.models`).
- The UI components that consume the state signals are external to this service.
- The actual API calls are delegated to `ProjectService` and `AssetService` ([app/components/home/home.service.ts](/app/components/home/home.service.md) relies on these services).
- The definition of asset types is in `editor/assets/asset-type.ts` ([editor/assets/asset-type.md](/editor/assets/asset-type.md)).

## How it works
### Loading Projects and Templates
1. Call `load()`: Sets `loading` to true, clears `loadError`.
2. Calls `this.projectsApi.listProjects()` via `firstValueFrom`.
3. On success, sets `projects` signal with the returned list.
4. On failure, logs error and sets `loadError` using `ErrorText.of` and translation.
5. Sets `loading` to false in `finally`.
6. Call `loadTemplates()`: Checks if `templates` signal has content; if not, calls `this.projectsApi.listTemplates()` and sets the `templates` signal.

### Creating a New Project
1. Call `create(name, template, description)`.
2. Calls `this.projectsApi.createProject` with trimmed inputs.
3. On success, updates `projects` signal by appending the new project.
4. Calls `notify` with a success message.

### Updating or Deleting a Project
1. Call `update(project, changes)`: Calls `this.projectsApi.updateProject`. On success, calls `replace` to update the local state. On failure, calls `fail` to notify the user.
2. Call `remove(project)`: Calls `this.projectsApi.deleteProject`. On success, filters the project out of the `projects` signal. On failure, calls `fail`.

### Opening a Project in Editor
1. Call `openInEditor(project)`.
2. Calls `listScenes(project)` to get all scenes.
3. Determines the scene to open using `ProjectList.sceneToOpen(project, scenes)` or falls back to `createScene` if necessary.
4. Calls `openScene(project, scene.id)` to trigger router navigation.

### Scene Creation Flow
1. Call `createScene(project, name, existing)`.
2. Generates a unique filename using `ProjectNames.freeCopy` based on the project's scenes folder (`SCENES_FOLDER`).
3. Creates a `DefaultScene` object and converts it to a JSON `File` blob.
4. Calls `this.assets.uploadAsset` to save the new scene asset to the project's scenes folder.

## Changing it
### Modifying Project Filtering Logic
1. Modify the `visible` computed property in `HomeService`.
2. Adjust the filtering logic passed to `ProjectList.filter` or the sorting logic passed to `ProjectList.sort`.

### Changing Project Creation Defaults
1. Modify the `create` method in `HomeService`.
2. Adjust the default values passed to `this.projectsApi.createProject` call.

### Altering Scene Duplication Behavior
1. Modify the `duplicateScene` method in `HomeService`.
2. Change how `ProjectNames.freeCopy` is used or how the initial content blob is generated before calling `this.assets.uploadAsset`.

## Contracts & pitfalls
- The `visible` computed property relies on `this.projects()` being fully loaded and accurate before its results are meaningful.
- `setArchived` relies on `update` succeeding; if `update` fails, the state change is not reflected, and the notification might be misleading.
- `importZip` attempts to rename the imported project if a name conflict exists; this relies on `this.projectsApi.updateProject` succeeding for the rename to take effect.
- `notify` uses different timeouts (3500ms vs 7000ms) based on the `HomeNotice['type']`; changing this affects user feedback duration.

## Configuration
No configuration.
