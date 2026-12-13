# HomeComponent (`src/app/components/home/home.component.ts`)

This component serves as the central hub for the application, managing navigation between the project list view (`/home`) and individual project views (`/home/:project`).

## Look here to
- How to trigger the navigation to a specific project page from the URL parameters?
- Where is the logic to handle a project being deleted and redirecting the user?
- How to ensure the view scrolls to the top when the component initializes or route changes?
- Where is the global keyboard shortcut handler for focusing the search input?
- How to handle the state when a project ID is present in the URL but not found in the loaded projects?

## Not here
- The definition of `ProjectResponse` models: found in `../../api/models/omega-api.models`.
- The implementation of project loading and dialog management: handled by `HomeService` ([./home.service.md](/src/app/components/home/home.service.md)).
- The translation keys: managed by `scoped` from `../../../i18n/i18n`.

## How it works
### Initialization and Route Subscription
1. `ngOnInit` subscribes to `route.paramMap` using `takeUntilDestroyed(this.destroyRef)`.
2. Upon parameter change, `projectId` signal is set from the 'project' parameter.
3. `this.home.dialog.set(null)` clears any open dialogs.
4. `window.scrollTo?.({ top: 0 })` forces a scroll to the top.
5. `this.home.load()` is called to initiate the initial project data load.

### Handling Project Creation Events
1. `onCreated` receives an event containing a `ProjectResponse` and a boolean `openEditor`.
2. `this.home.dialog.set(null)` closes any active dialog.
3. If `event.openEditor` is true, `this.home.openInEditor(event.project)` is called.
4. Otherwise, `this.home.openProjectPage(event.project)` is called.

### Handling Project Deletion
1. `onDeleted` calls `this.home.dialog.set(null)` to close any active dialog.
2. If `this.projectId()` has a value, `this.router.navigate(['/home'])` is executed to navigate back to the list view.

### Global Keyboard Shortcut Listener
1. The `@HostListener('document:keydown')` intercepts key presses.
2. It checks if the pressed key is '/' AND if `this.home.dialog()` is active.
3. It verifies the event target is not within an input, textarea, select, or contenteditable element.
4. If conditions are met, it finds the element with class `.search input` and calls `event.preventDefault()` before focusing it.

## Changing it
### Modifying Project Navigation Logic
1. Update the logic within `onCreated` to handle a new state or action when a project is created.
2. If the action requires a different view, adjust the call to `this.home.openProjectPage(event.project)` or `this.home.openInEditor(event.project)`.
3. Ensure that any necessary state cleanup is performed by calling `this.home.dialog.set(null)` before navigation.

### Changing the Redirect After Deletion
1. Modify the `onDeleted` method to navigate to a different route instead of `['/home']`.
2. Update the call to `this.router.navigate()` with the new target path.
3. Verify that `this.home.dialog.set(null)` is still called to maintain UI consistency.

## Contracts & pitfalls
- The component relies on `HomeService` to manage the state of the dialog (`this.home.dialog()`) and project data (`this.home.find()`, `this.home.loading()`, `this.home.loadError()`).
- The `notFound` computed signal relies on `this.home.loading()` and `this.home.loadError()` being accurate reflections of the service state.
- The keyboard shortcut listener assumes the existence of an element with class `.search input` in the DOM.
- Navigation relies on `ActivatedRoute` providing a 'project' parameter for single-project views.

## Configuration
No configuration.
