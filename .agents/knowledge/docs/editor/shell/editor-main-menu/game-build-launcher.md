# GameBuildLauncher (`editor/shell/editor-main-menu/game-build-launcher.ts`)

This class is responsible for initiating the game build process for the currently active project, handling checks for unsaved changes and project loading errors.

## Look here to
- How do I trigger the game build process from the main menu?
- Where is the logic to check if the current scene is dirty before building?
- How is the active project ID retrieved before starting the build?
- How can I handle the case where the project associated with the active state cannot be loaded?

## Not here
- The definition of the active project ID: managed by the editor state ([editor/core/editor-state.service.md](/editor/core/editor-state.service.md)).
- The mechanism for showing notifications: handled by the toast service ([editor/shell/toast/toast.service.md](/editor/shell/toast/toast.service.md)).
- The implementation of project retrieval: located in the project service ([app/api/services/project.service.md](/app/api/services/project.service.md)).

## How it works
### Initiating the Build Flow
1. `open()` is called.
2. It retrieves the `id` of the active project using `this.state.activeProject()?.id`. If no ID exists, the function returns early.
3. It checks if the scene is dirty using `this.dirty.dirty()`. If dirty, it calls `this.explorer.ask()` to prompt the user about building an unsaved project. If the user denies the prompt, the function returns early.
4. It attempts to retrieve the project object by ID using `this.projects.getProjectById(id)` and converts the resulting Observable to a promise using `firstValueFrom()`.
5. If successful, it sets the `building` state in the host service using `this.host.building.set()` with the retrieved project object.
6. If an error occurs during project retrieval, it logs the error and shows a "project not loaded" toast notification via `this.toast.show()`.

## Changing it
### Modifying the Unsaved Build Prompt Logic
1. Modify the call to `this.explorer.ask()` within `open()` to change the prompt text or the available buttons.
2. Ensure the `tr()` function from `scoped('editor.editor_main_menu')` is correctly configured in `i18n/i18n.md` to provide the desired strings.
3. If the build logic needs to be conditional on more than just the `dirty()` state, add checks before the `this.explorer.ask()` call.

## Contracts & pitfalls
- The `open()` method relies on `this.state.activeProject()?.id` returning a valid ID for the build to proceed.
- The build process assumes that `this.projects.getProjectById(id)` will eventually resolve to a valid project object or throw an error that is caught.
- The `this.dirty.dirty()` check dictates whether the user is prompted regarding unsaved work; bypassing this check requires modifying the dependency injection setup or the service itself.

## Configuration
No configuration.
