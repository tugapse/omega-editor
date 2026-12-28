# PackageLibraryWindow (`src/editor/assets/packages/library-window/library-window.ts`)

This component manages the user interface for viewing, installing, and managing available packages within the editor environment.

## Look here to
- How do I open the package library window programmatically?
- Where is the logic to filter packages based on a search query?
- How do I initiate the installation process for a specific package?
- What triggers a refresh of the available packages list?
- How is the user prompted to confirm adding or updating a package?

## Not here
- The structure and definition of a package: defined in [app/api/models/package.models.md](/app/api/models/package.models.md).
- The mechanism for displaying transient messages: handled by [editor/shell/toast/toast.service.md](/editor/shell/toast/toast.service.md).
- The global mechanism for opening windows: managed by [editor/shell/window/window.service.md](/editor/shell/window/window.service.md).

## How it works
### Initializing the Window
1. Call `PackageLibraryWindow.open(windows)` to open the window instance using `WindowService`.
2. Upon component initialization (`ngOnInit`), call `this.library.refresh()` to fetch the latest package data.

### Filtering Packages
1. The `query` signal is updated by user input.
2. The `shown` computed signal filters `this.library.packages()` by checking if every word in the query (case-insensitive) is present in the package's name or description.

### Installing a Package
1. The `install(item)` method is called with a `PackageResponse`.
2. It first calls `confirmed(item)` to check if the package needs updating or if it should be added to the source project. If confirmation fails, the process exits.
3. `this.installing` is set to the item's ID.
4. `this.library.install(item)` is awaited.
5. Based on the return value (`done.updated` or not), a success toast is shown via `ToastService`.
6. On any outcome, `this.installing` is reset to `null`.

### Deleting a Package
1. The `delete(item)` method is called.
2. It prompts the user via `AssetsExplorerService.ask()` for confirmation. If confirmation fails, the process exits.
3. `this.library.delete(item)` is executed within a `try/catch` block wrapped by `attempt`.

## Changing it
### Modifying Package Filtering Logic
1. Update the logic inside the `shown` computed signal to change how `words.every((word) => text.includes(word))` operates.
2. Ensure the query input binding in `library-window.html` correctly updates the `query` signal.

### Changing Installation Success/Failure Messaging
1. Modify the success/error messages passed to `this.toast.show()` or `this.toast.error()` within `install(item)`.
2. Update the corresponding translation keys in the `tr` scope or the `ErrorText` definitions.

## Contracts & pitfalls
- The `confirmed(item)` method relies on `this.library.state(item)` returning one of the expected states ('outdated' or otherwise) to correctly determine the user prompt.
- `install(item)` relies on `this.library.install(item)` returning an object with `updated` (boolean) and `version`/`folder` properties for toast messaging.
- The `delete(item)` flow depends on `AssetsExplorerService.ask()` returning a boolean indicating user consent.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must correctly trigger Angular change detection (e.g., via signals or observable subscriptions).

## Configuration
No configuration.
