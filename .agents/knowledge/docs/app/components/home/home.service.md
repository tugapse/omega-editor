# HomeService (`src/app/components/home/home.service.ts`)

This service manages the state and business logic for the projects hub, handling listing, creation, updating, and navigation related to user projects.

## Look here to
- How to load the initial list of all projects from the API?
- Where to change the logic for filtering or sorting the projects displayed on the home screen?
- How to trigger the creation of a new project with specific dimensions?
- What is the flow for opening a project in the editor, including scene selection?
- How to handle the process of exporting a project as a ZIP file?
- Where is the logic to set the default scene for a project upon launch?

## Not here
- The definition of project templates: found in `../../api/models/omega-api.models`.
- The implementation of project API calls: handled by `ProjectService` ([../../api/services/project.service.md](/ai/api/services/project.service.md)).
- The structure of project settings data: defined in `runtime/project-settings.ts` ([runtime/project-settings.md](/ai/runtime/project-settings.md)).

## How it works
### Loading Projects
1. `load()` is called, setting `loading` to true.
2. `this.projectsApi.listProjects()` is called via `firstValueFrom`.
3. On success, `this.projects` is set with the returned list.
4. On failure, `loadError` is set using `ErrorText.of` and the translation key `tr('status.load_failed')`.
5. `loading` is set to false in `finally`.

### Loading Templates
1. `loadTemplates()` checks if `this.templates()` has content; if so, it exits.
2. `this.projectsApi.listTemplates()` is called via `firstValueFrom`.
3. On success, `this.templates` is set. Errors are logged but do not halt execution.

### Creating a Project
1. `create()` calls `this.projectsApi.createProject` with trimmed name/description.
2. If `dimension` is provided, it reads current settings via `this.projectSettings.read(project.id)`.
3. It calculates `chosen` settings using `ProjectSettingsData.forNewProject`.
4. If `chosen` exists, it writes the new settings using `this.projectSettings.write`.
5. The new project is added to `this.projects` using `update`.
6. A notification is triggered using `tr('button.created_project', { name: project.name })`.

### Opening in Editor
1. `openInEditor(project)` first calls `listScenes(project)` to get all scenes.
2. It determines the scene to open using `ProjectList.sceneToOpen(project, scenes)`.
3. If `sceneToOpen` returns null, it calls `createScene(project, ...)` to generate a default scene.
4. Finally, `openScene(project, scene.id)` is called to navigate the router.

### Playing a Project
1. `play(project)` calls `listScenes(project)`.
2. It determines the main scene using `ProjectList.mainScene(project, scenes)`.
3. If no scene is found, it calls `openInEditor(project)`.
4. If a scene is found, it navigates the router to the editor state using `PlayOnOpen.STATE`.

### Importing a ZIP
1. `importZip(file)` validates the file extension is `.zip`.
2. `this.projectsApi.importProject(file)` is called.
3. If the imported name conflicts with existing projects, `this.projectsApi.updateProject` is called to rename it.
4. The resulting project is added to `this.projects`.
5. `openProjectPage(project)` is called to navigate to the project view.

## Changing it
### Modifying Project Filtering/Sorting Logic
1. Adjust the logic within `visible` computed property, specifically within `ProjectList.filter` or `ProjectList.sort`.
2. If the filtering/sorting logic depends on user preferences, ensure `setSort` and `setView` correctly update the signals which feed into `visible`.

### Changing Project Creation Behavior
1. Modify the `create()` method to alter how `ProjectSettingsData.forNewProject` is called or how the resulting settings are written via `this.projectSettings.write`.
2. If the API call needs different parameters, update the call to `this.projectsApi.createProject`.

### Altering Scene Creation Defaults
1. Modify the `createScene()` method to change the default content provided to `DefaultScene.file()`.
2. If the required settings for a new scene are different, update the logic reading from `this.projectSettings.read(project.id)`.

## Contracts & pitfalls
- The `visible` computed property relies on `ProjectList.sort` and `ProjectList.filter` correctly implementing the sorting and filtering logic based on the current state of `this.projects()`, `this.query()`, and `this.showArchived()`.
- `setArchived` relies on `this.update()` succeeding; if the API update fails, the local state will not change, and the notification will reflect the failure.
- `duplicate()` relies on `ProjectNames.freeCopy` to generate a unique name; if this fails to produce a unique name, the API call might fail or overwrite data unexpectedly.
- `openInEditor` assumes that if `ProjectList.sceneToOpen` fails to find a scene, creating a default scene via `createScene` is the correct fallback.

## Configuration
No configuration.
