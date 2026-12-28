# PackageDialog (`src/editor/assets/packages/package-dialog/package-dialog.ts`)

This component manages the user interface for creating or updating a package definition based on selected project assets, handling saving and displaying package contents.

## Look here to
- How to trigger the saving of a package definition from the dialog.
- Where to find the default name suggestion for a package based on selected assets.
- How to listen for the dialog to be closed by the user.
- What conditions must be met before the package can be successfully saved.

## Not here
- The structure of the saved package data: defined in [app/api/models/package.models.md](/app/api/models/package.models.md).
- Internationalization strings: managed via [i18n/i18n.md](/i18n/i18n.md).
- Error message formatting: handled by [shared/error-text.ts](/shared/error-text.md).
- The definition of asset types: found in the imported `AssetTypes`.

## How it works
### Initialization Flow
1. `ngOnInit` executes: Calls `this.library.refresh()` to update the package library state.
2. It checks `this.chosen()` assets to determine the initial package name, setting `this.name` if it is empty, using `this.defaultName()`.
3. It attempts to load package contents using `this.library.contents(this.chosen())`, setting `this.contents` or an error via `this.error` if reading fails.

### Package Submission Flow
1. User interaction triggers `submit(event)`.
2. It checks `this.ready()`: ensures the dialog is not busy, a name is set, and files exist in contents. If not ready, it exits.
3. `this.busy` is set to true, and errors are cleared.
4. `this.library.save(this.name(), this.description().trim(), this.going())` is called, emitting the result via `this.saved`.
5. In the `finally` block, `this.busy` is set back to false.

### Closing Flow
1. The `@HostListener('keydown')` intercepts key presses.
2. If the key is 'Escape' and `this.busy()` is false, `this.closed.emit()` is called.

## Changing it
### Adjusting the default package name calculation
1. Modify the logic within `private defaultName()` to change how the first selected asset (`this.chosen()[0]`) determines the base name.
2. Ensure that if the asset kind is 'folder', the name is derived from `first.name`, otherwise, it uses `AssetPaths.split(first.name).base`.

### Modifying package content inclusion logic
1. Change the logic inside `protected readonly going` computed property.
2. This controls whether `contents.needed` files are included in the final package list, based on the state of `this.withNeeded()`.

## Contracts & pitfalls
- The `chosen` input must always be provided (`input.required<AssetEntry[]>()`).
- The `submit` method relies on `this.ready()` being true; if it is false, the save operation is skipped silently.
- The `this.going()` computed property combines files from `contents.files` and conditionally includes `contents.needed`.
- The `ngOnInit` relies on `this.library.refresh()` completing successfully before attempting to read contents.

## Configuration
No configuration.
