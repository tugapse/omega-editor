# ProjectsPage (`app/components/home/projects-page/projects-page.ts`)

This component serves as the main hub for viewing, managing, and interacting with a list of projects, handling features like searching, sorting, and project lifecycle actions.

## Look here to
- How to trigger the renaming workflow for a project.
- Where to find the logic for importing a project from a dropped zip file.
- How to define the available sorting options for the project list.
- What actions are available in the project context menu (e.g., 'editor', 'archive').
- How the component handles keyboard shortcuts for project interaction (Enter, F2, Delete).

## Not here
- The specific data structure for a project: defined in `ProjectResponse` (from `../../../api/models/omega-api.models`).
- The implementation of project data fetching and state management: handled by `HomeService` ([../home.service.md]).
- The translation strings used for labels and messages: managed by `scoped` ([../../../../i18n/i18n.md]).

## How it works
### Initializing the component
1. The `ProjectsPage` constructor calls `this.home.loadTemplates()` to load necessary templates.

### Opening a Project
1. A user interaction calls `open(project: ProjectResponse)`.
2. It checks if renaming is active (`this.renaming()`). If so, it exits.
3. If clear, it calls `this.home.openProjectPage(project)`.

### Context Menu Interaction
1. `openMenu(project, event)` is called on a click, setting the menu state (`this.menu`) with project details and coordinates.
2. `onMenuPick(id)` is called when a menu item is selected.
3. `act(id, project)` executes the chosen action based on the `id` (e.g., calling `this.home.openInEditor(project)` for 'editor', or `this.home.setArchived(project, true)` for 'archive').

### Renaming a Project
1. `startRename(project)` sets the renaming state (`this.renaming`) and initializes the input field with the current project name.
2. The user modifies the text, and `renameError` computes validation against `this.home.projects()`.
3. `commitRename(project)` is called upon submission. It validates the name against `this.renameError()`. If valid, it calls `this.home.update(project, { name })` and clears the renaming state.

### Importing a Project via Drag/Drop
1. `onDragEnter` increments `this.dragDepth` and sets `this.dropping` to true if the event contains 'Files'.
2. `onDragOver` prevents default behavior and sets `dropEffect` to 'copy'.
3. `onDragLeave` decrements `this.dragDepth` and sets `this.dropping` to false when the depth reaches zero.
4. `onDrop` calls `this.home.importZip(event.dataTransfer.files[0])` and resets the drop state.

## Changing it
### Modifying project actions in the context menu
1. Update the `menuItems` method in `ProjectsPage` to include the new action ID and label.
2. Update the `act` method's `switch` statement to handle the new action ID, calling the appropriate method on `this.home`.

### Changing the renaming validation logic
1. Modify the `renameError` computed property to incorporate new validation rules.
2. Ensure that `commitRename` correctly handles the return value of `this.home.update` if the validation logic relies on server feedback.

### Altering drag-and-drop file handling
1. Adjust the logic within `onDragEnter`, `onDragOver`, or `onDrop` to filter or process the `event.dataTransfer` differently before calling `this.home.importZip`.

## Contracts & pitfalls
- The component relies on `HomeService` to provide the current list of projects via `this.home.projects()` for validation during renaming.
- The renaming workflow is blocked if `this.renaming()` is active, preventing concurrent renaming operations.
- Keyboard shortcuts (F2 for rename, Del for delete) are only active if renaming is not in progress.
- The `commitRename` method relies on `this.renameError()` returning null to proceed with the update call to `this.home.update`.

## Configuration
No configuration.
