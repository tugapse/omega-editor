# ProjectsPage (`src/app/components/home/projects-page/projects-page.ts`)

This component serves as the central hub for viewing, managing, and interacting with a collection of projects, handling display logic, sorting, and context menus.

## Look here to
- How to change the available sorting options for the project list (e.g., adding 'alphabetical').
- Where to modify the context menu actions available for a specific project.
- How to implement or change the logic for renaming a project, including validation.
- Where to hook into the file import process via drag-and-drop or file input.
- How to change the default behavior when a project is opened from the list.

## Not here
- The actual API calls to fetch or update project data are handled by `HomeService` ([../home.service.md]).
- The structure and definition of a project are defined in `ProjectResponse` ([../../../api/models/omega-api.models.md]).
- The specific UI templates and styling are located in `./projects-page.html` and `./projects-page.scss`.

## How it works
### Initializing Component State
1. The component constructor calls `this.home.loadTemplates()` to initialize necessary templates via `HomeService`.

### Project Interaction Flow (Menu/Keyboard)
1. A user interacts with a project (e.g., right-clicks or presses F2/Enter).
2. `onMenuPick` or `onCardKey` is called, which checks if a project is currently being renamed (`this.renaming()`).
3. If not renaming, `act(id, project)` is called, which executes the specific action (e.g., calling `this.home.openInEditor(project)` for 'editor' or `this.startRename(project)` for 'rename').

### Renaming Flow
1. `startRename(project)` sets the `renaming` signal and populates `renameText` with the current project name.
2. The component waits for user input and then `commitRename(project)` is called.
3. `commitRename` validates the new name against `renameError()` (which uses `ProjectNames.projectError`) and, if valid, calls `this.home.update(project, { name })`.
4. If successful, `renaming` is set to `null`.

### File Import Flow
1. If a file input is used, `onImportPicked` extracts the file and calls `this.home.importZip(file)`.
2. If drag-and-drop is used, `onDragEnter` sets `dropping` to true and increments `dragDepth`.
3. `onDragOver` ensures `dropEffect` is 'copy'.
4. `onDrop` calls `this.home.importZip(event.dataTransfer.files[0])` and resets the dropping state.

## Changing it
### Modifying Project Menu Actions
1. Update the `menuItems(project: ProjectResponse)` method in `ProjectsPage`.
2. Change the structure or add new entries to the returned `HomeMenuItem[]` array.
3. If a new action is added, implement the corresponding logic within the `act(id: string, project: ProjectResponse)` switch statement, potentially calling new methods on `HomeService`.

### Implementing a New Project Sort Option
1. Modify the `this.sorts` array definition within `ProjectsPage` to include the new sort ID and label.
2. Ensure the corresponding logic exists or is triggered within the view layer that consumes `this.sorts`.
3. Update the localization keys in `tr()` calls if the label requires translation.

## Contracts & pitfalls
- The component relies on `HomeService` to manage all state changes (opening, updating, archiving) via methods like `openProjectPage` and `update`.
- Renaming is blocked if `this.renaming()` is truthy, preventing concurrent renaming operations.
- `commitRename` relies on `ProjectNames.projectError` to determine validity; any change to that validation logic must be mirrored here.
- The drag-and-drop state relies on `dragDepth` being correctly managed across `onDragEnter`, `onDragOver`, and `onDragLeave` to prevent premature state changes.

## Configuration
No configuration.
