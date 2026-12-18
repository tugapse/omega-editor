# HomeComponent (`src/app/components/home/home.component.ts`)

This component serves as the central hub for project navigation, displaying either a list of projects or the details of a single selected project based on the URL.

## Look here to
- How to change the component's behavior when the URL parameter for a project ID changes.
- Where to handle the creation of a new project and decide whether to open the editor or the project page.
- How to trigger navigation back to the project list after a project is deleted.
- How to implement global keyboard shortcuts (like pressing '/') when a dialog is open.
- Where to find the current project's data or determine if a project ID is present but not found in the list.

## Not here
- The definition of `ProjectResponse`: this is imported from `../../api/models/omega-api.models`.
- The logic for loading or error handling of projects: this is managed by `HomeService` (in `src/app/components/home/home.service.ts`).
- The implementation of the dialogs: `NewProjectDialog`, `DeleteProjectDialog`, and `BuildDialog` are imported but their internal logic is elsewhere.

## How it works
### Initialization and Route Watching
1. `ngOnInit` subscribes to `this.route.paramMap` to monitor URL changes.
2. When parameters change, `this.projectId` is updated with the 'project' parameter.
3. `this.home.dialog.set(null)` is called, and the viewport scrolls to the top.
4. `this.home.load()` is called to fetch initial project data.

### Handling Project Creation
1. `onCreated` is called upon project creation.
2. `this.home.dialog.set(null)` clears any active dialog.
3. If `event.openEditor` is true, `this.home.openInEditor(event.project)` is called; otherwise, `this.home.openProjectPage(event.project)` is called.

### Handling Project Deletion
1. `onDeleted` is called when a project is deleted.
2. `this.home.dialog.set(null)` clears any active dialog.
3. If `this.projectId()` is set, `this.router.navigate(['/home'])` is executed to return to the list view.

### Global Keyboard Shortcut Listener
1. The `@HostListener('document:keydown')` intercepts key presses.
2. It checks if the key is '/' and if `this.home.dialog()` is active.
3. It verifies that the target element is not an input, textarea, select, or contenteditable element.
4. If conditions are met, it prevents the default key event and focuses the element with the class '.search input'.

## Changing it
### Modifying the Project ID Source
1. Change the logic within the `this.route.paramMap.pipe(...)` subscription in `ngOnInit` to read the project ID from a different route parameter or source.
2. Ensure `this.projectId.set()` is called with the new value.
3. Verify that `this.home.dialog.set(null)` is still called upon route change to reset the UI state.

### Changing Post-Creation Behavior
1. Modify the `onCreated` method signature or logic to change the default action after creation.
2. Update the conditional check `if (event.openEditor)` to reflect the new decision logic.
3. Ensure that if `event.openEditor` is false, the call to `this.home.openProjectPage(event.project)` is correct.

## Contracts & pitfalls
- The component relies on `HomeService` to provide the current list of projects via `this.home.find(this.projectId())`.
- The `notFound` computed signal relies on `this.home.loading()` and `this.home.loadError()` being accurate indicators of data availability.
- The `onKey` listener assumes the existence of an element matching `.search input` in the DOM when a dialog is open.
- The `onDeleted` method assumes that navigating to `['/home']` is the correct fallback when a project is deleted.

## Configuration
No configuration.
