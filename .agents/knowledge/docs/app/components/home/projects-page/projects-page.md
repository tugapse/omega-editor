# ProjectsPage (`app/components/home/projects-page/projects-page.ts`)

This component serves as the central hub for viewing, managing, and interacting with a list of projects, handling features like sorting, searching, and context menu actions.

## Look here to
- How to change the available sorting options displayed on the projects page?
- Where is the logic to handle renaming a project when the user presses F2?
- How to trigger the opening of a project in the editor or code view from this page?
- What controls the state when a user is dragging files onto the page for import?
- How to implement custom logic for the context menu actions (e.g., adding a new action)?

## Not here
- The definition of a `ProjectResponse` model: found in `../../../api/models/omega-api.models`.
- The implementation details of project list rendering (e.g., grid vs list): found in `../project-list`.
- The logic for project naming validation: found in `../project-names`.

## How it works
### Initialization Flow
1. The component constructor calls `this.home.loadTemplates()` to initialize necessary templates via the injected `HomeService`.

### Project Interaction Flow (Menu Action)
1. User triggers context menu via `openMenu(project, event)`, setting the `menu` signal with the project and coordinates.
2. User selects an action via `onMenuPick(id)`, which calls `act(id, project)`.
3. `act` uses a `switch` statement to delegate the action (e.g., 'editor', 'rename', 'archive') to the `HomeService` or sets the `dialog` state.

### Project Interaction Flow (Keyboard Shortcut)
1. User interacts with a project card, triggering `onCardKey(project, event)`.
2. If 'Enter' is pressed, `this.home.openProjectPage(project)` is called.
3. If 'F2' is pressed, `startRename(project)` is called, which sets the `renaming` signal and focuses the rename input field.
4. If 'Delete' is pressed, `this.home.dialog.set({ kind: 'delete', project })` is called.

### Renaming Flow
1. `startRename(project)` sets `renaming` to the project ID and initializes `renameText` with the current name.
2. The user modifies the input, and `renameError` is computed based on `ProjectNames.projectError`.
3. User commits via `commitRename(project)`: checks if `renaming` matches, validates the name against `renameError`, and if valid, calls `this.home.update(project, { name })`.

### File Import Flow (Drag and Drop)
1. Dragging starts: `onDragEnter` increments `dragDepth` and sets `dropping` to true.
2. Dragging over: `onDragOver` ensures `dropEffect` is 'copy'.
3. Dragging leaves: `onDragLeave` decrements `dragDepth` and sets `dropping` to false if depth reaches zero.
4. Dropping: `onDrop` resets `dragDepth` and calls `this.home.importZip(event.dataTransfer.files[0])`.

## Changing it
### Modifying available menu actions
1. Update the `menuItems(project: ProjectResponse)` method in `ProjectsPage`.
2. Ensure any new action ID maps correctly to a handler in the `act(id: string, project: ProjectResponse)` switch statement.
3. If the action requires UI/dialog interaction, update the relevant dialog service calls within `act`.

### Changing renaming validation logic
1. Modify the `ProjectNames.projectError` function within `../project-names`.
2. If the validation logic changes, ensure `commitRename` correctly handles the resulting error state before calling `this.home.notify`.

## Contracts & pitfalls
- The `renaming` signal must be null before any other project action (like `open` or `onCardKey`) can proceed, as checked in `open` and `onCardKey`.
- `commitRename` relies on `this.home.update` succeeding; failure to handle the promise resolution correctly could leave the UI in a stale renaming state.
- The drag/drop handlers rely on `event.dataTransfer?.types.includes('Files')` to correctly identify file drops.
- `activity` calculation assumes `project.lastOpenedAt` and `project.updatedAt` are comparable date objects.

## Configuration
No configuration.
