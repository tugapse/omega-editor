# HomeService (`src/app/components/home/home.service.ts`)

This service manages the state and business logic for the projects hub, handling project listings, filtering, sorting, creation, updates, and scene management.

## Look here to
- How to fetch and display the current list of projects in the home view?
- Where is the logic to create a new project with a specific dimension?
- How can I change the default sorting or view mode for the project list?
- How does the service handle importing a project from a local ZIP file?
- Where is the function to open a project directly into the code editor or scene view?
- How are project settings (like start scene) updated via the API?

## Not here
- The structure of a notification object: defined by `HomeNotice` interface.
- The definition of project templates: managed by `ProjectTemplate` models.
- The logic for reading/writing project settings: handled by `ProjectSettingsStore` ([editor/project/project-settings-store.md]).
- The specific API calls for project listing: delegated to `ProjectService` ([../../api/services/project.service.ts]).

## How it works
### Loading Projects and Templates
1. Call `load()`: Sets `loading` to true, clears `loadError`.
2. Calls `this.projectsApi.listProjects()` via `firstValueFrom`.
3. On success, sets `projects` signal with results; on failure, sets `loadError` using `ErrorText` and `tr('status.load_failed')`.
4. Sets `loading` to false in `finally`.
5. Call `loadTemplates()`: Checks if `templates` signal has data; if not, calls `this.projectsApi.listTemplates()` via `firstValueFrom` and sets `templates`.

### Calculating Visible Projects
1. The `visible` computed property executes:
2. It filters the current `projects` signal based on the `query` signal and `showArchived` signal.
3. It sorts the filtered list using `ProjectList.sort` based on the current `sort` signal.

### Creating a New Project
1. Call `create(name, template, description, dimension)`:
2. Calls `this.projectsApi.createProject` via `firstValueFrom` to get the new `project`.
3. If `dimension` is provided, it reads existing settings via `this.projectSettings.read(project.id)`.
4. It determines the chosen settings using `ProjectSettingsData.forNewProject` and writes them back using `this.projectSettings.write`.
5. Updates the local state by appending the new project to `this.projects`.
6. Notifies the user via `tr('button.created_project')`.

### Opening a Project in Editor
1. Call `openInEditor(project)`:
2. Calls `this.listScenes(project)` to fetch all scenes for the project.
3. Determines the scene to open using `ProjectList.sceneToOpen(project, scenes)`.
4. If no scene is determined, it calls `this.createScene(project, ...)` to generate a default scene.
5. Finally, calls `this.openScene(project, scene.id)` to navigate the router.

### Scene Creation Flow
1. Call `createScene(project, name, existing)`:
2. Generates a unique filename using `ProjectNames.freeCopy` based on the provided name and existing scene names.
3. Reads current project settings via `this.projectSettings.read(project.id)`.
4. Creates a `File` object containing `DefaultScene.file` data, serialized as JSON.
5. Uploads the asset using `this.assets.uploadAsset` to the `/Scenes` folder.

## Changing it
### Modifying Project Filtering Logic
1. Update the `query` signal setter or the `showArchived` signal setter.
2. The `visible` computed property will automatically recalculate the filtered and sorted list.
3. If filtering logic needs to change, modify the implementation within `ProjectList.filter` (external dependency).

### Changing Default Scene Creation Behavior
1. Modify the logic inside `createScene` to change how `DefaultScene.file` is constructed.
2. If the default scene structure changes, update the `DefaultScene` module ([@editor/scene/default-scene.ts]).
3. Ensure the `ProjectSettingsData.forNewProject` logic in `create` correctly handles the new default settings if dimension is involved.

### Altering Project State Persistence
1. Modify `savePrefs()` to include new preference signals (e.g., a new `theme` signal).
2. Update `HomePrefs` interface and the logic in `readPrefs()` to handle the new key in `localStorage`.

## Contracts & pitfalls
- The `visible` computed property relies on `ProjectList.sort` and `ProjectList.filter` maintaining consistent behavior for sorting and filtering across all calls.
- `setArchived` relies on `update` succeeding; if `update` fails, the local state is not changed, but the user is notified of the failure.
- `create` assumes that if `dimension` is provided, reading settings via `this.projectSettings.read` will succeed or return a state that `ProjectSettingsData.forNewProject` can handle gracefully.
- `importZip` assumes the imported project name can be safely modified using `ProjectNames.freeCopy` to avoid collisions, and it attempts to update the name if a collision is detected.

## Configuration
No configuration.
