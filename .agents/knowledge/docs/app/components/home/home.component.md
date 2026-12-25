# HomeComponent (`src/app/components/home/home.component.ts`)

This component serves as the main projects hub, managing the view state between the project list and a specific project detail view based on the URL.

## Look here to
- How to change the initial data loading behavior for the projects list?
- Where should I modify the logic for handling a newly created project?
- How is the component aware of changes when navigating to a specific project ID?
- What controls the behavior when the '/' key is pressed while a dialog is open?
- Where is the URL parameter 'project' read from?

## Not here
- The definition of a `ProjectResponse` object: found in `../../api/models/omega-api.models`.
- The mechanism for internationalization lookups: handled by `[i18n/i18n.md]`.
- The URL for the editor guide: provided by `[editor/help/editor-guide.service.md]`.

## How it works
### Initializing Component State
1. `ngOnInit` subscribes to `route.paramMap` changes using `takeUntilDestroyed(this.destroyRef)`.
2. Upon parameter change, `projectId` signal is set from the 'project' parameter.
3. `this.home.dialog.set(null)` is called, clearing any open dialog.
4. `window.scrollTo?.({ top: 0 })` is executed to scroll to the top of the page.
5. `this.home.load()` is called to initiate the initial data load.

### Handling Project Creation
1. `onCreated` receives an event containing the `ProjectResponse` and an `openEditor` boolean.
2. `this.home.dialog.set(null)` is called.
3. If `event.openEditor` is true, `this.home.openInEditor(event.project)` is called.
4. Otherwise, `this.home.openProjectPage(event.project)` is called.

### Handling Project Deletion
1. `onDeleted` is called, which first calls `this.home.dialog.set(null)`.
2. If `this.projectId()` is set, `this.router.navigate(['/home'])` is called to return to the list view.

### Keyboard Shortcut Listener
1. `@HostListener('document:keydown', ['$event'])` captures keydown events.
2. The event is processed only if the key is '/' and `this.home.dialog()` is active.
3. It checks if the target element is inside an input, textarea, select, or contenteditable element; if so, it exits.
4. It queries for `.search input` and, if found, prevents default behavior and calls `.focus()` on the search input.

## Changing it
### Modifying Project Creation Flow
1. Update the logic within `onCreated` to change how `event.openEditor` affects navigation or state.
2. Ensure that any consuming component correctly passes the `openEditor` flag in the event payload.

### Changing Initial Data Loading
1. Modify the call to `this.home.load()` in `ngOnInit` to pass new parameters or trigger different loading strategies.
2. Verify that the `ActivatedRoute` subscription correctly handles subsequent parameter changes after the initial load.

## Contracts & pitfalls
- The component relies on `this.home.find(this.projectId())` to return a valid `ProjectResponse` or `undefined` based on the current `projectId`.
- The `notFound` computed signal relies on `this.home.loading()` and `this.home.loadError()` accurately reflecting the state of the `HomeService`.
- The `onKey` listener assumes the existence of an element with the class `.search` containing an input field.
- `this.home.dialog()` must correctly reflect the state of the dialogs managed by `HomeService`.

## Configuration
No configuration.
