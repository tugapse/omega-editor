# PackageLibraryService (`src/editor/assets/packages/package-library.service.ts`)

This service manages the local representation of available packages in the library and tracks which packages are installed within the current project.

## Look here to
- How to refresh the list of available packages and installed versions in the current project?
- Where is the logic to determine if a package is 'outdated' compared to the library version?
- How to save the current project's files as a new or updated package in the library?
- What is the flow for installing a package into the project and updating the explorer?
- How to retrieve the contents of a package based on selected assets in the explorer?
- How to ensure the package pictures are kept in sync with the API?

## Not here
- The definition of a package model: found in [app/api/models/package.models.md].
- The API calls for listing or installing packages: handled by [app/api/services/package.service.md].
- Asset content retrieval: managed by [app/api/services/asset.service.md].
- Project synchronization logic: located in [editor/core/project-sync.service.md].

## How it works
### Refreshing Library and Installed State
1. `refresh()` is called to update state.
2. It concurrently calls `this.api.list()` to get all library packages and `this.api.installed(project)` to get installed packages for the current `projectId`.
3. If the project ID changes during the call, it exits early.
4. `this.packages` is set with the list from the API.
5. `this.installs` is populated from the installed list, keyed by `packageId`.
6. `loadPictures(packages)` is called to synchronize package pictures.

### Determining Package State
1. `state(item)` checks if an install record exists for the package ID in `this.installs()`.
2. If no install exists, it returns 'absent'.
3. If an install exists, it compares `install.version` against `item.version` to return 'outdated' or 'current'.

### Saving a Package
1. `save()` determines if an existing package with the same name exists using `this.named(name)`.
2. It constructs the contents object including `projectId` and asset IDs.
3. It calls `this.api.publish()` if existing, or `this.api.create()` if new.
4. After saving, `takePicture()` is called asynchronously to generate and save a picture.
5. Finally, `this.refresh()` is called to update the local state.

### Installing a Package
1. `install(item)` wraps the operation in `this.sync.own()` to ensure synchronization.
2. It calls `this.api.install(project, item.id)` to perform the installation.
3. Upon success, it calls `this.explorer.refresh()` and `this.refresh()` to update the explorer and local package state.
4. If the installation returns script data, `this.explorer.buildScripts()` is called.

### Loading Package Contents
1. `contents(chosen)` first determines the installed package (`installedAt(chosen)`) corresponding to the selected assets.
2. It gathers asset entries from both the selection (`chosen`) and the installed package's folders (`both`).
3. It initializes `PackageContentsFinder` using `this.explorer.files()` and a callback that fetches text content via `this.assets.getTextAssetContent(project, file.id)`.

## Changing it
### Modifying Package State Logic
1. Change the comparison logic inside `state(item)` if the definition of 'outdated' needs adjustment.
2. Ensure that any change to version comparison is reflected in the UI components consuming `this.packages()` and `this.installs()`.

### Changing Package Saving Behavior
1. Modify the logic inside `save()` to change how `this.api.create` or `this.api.publish` is called based on package name or other criteria.
2. If picture generation is optional, adjust the `.catch()` block in `save()` to handle the failure differently than logging a warning.

### Altering Package Installation Side Effects
1. Adjust the actions taken inside `install(item)` after a successful API call, such as changing which explorer methods are called (`this.explorer.refresh()` or `this.explorer.buildScripts()`).
2. If the installation should not block the UI, the `this.sync.own()` wrapper might need modification or removal.

## Contracts & pitfalls
- `refresh()` relies on `this.projectId()` being stable or correctly updated before API calls are made; an early exit occurs if `project !== this.projectId()`.
- `contents()` assumes `this.projectId()` is defined (`!`) when calculating installed packages.
- `takePicture()` silently ignores errors during picture generation/saving via `.catch((err) => console.warn(...))`.
- `loadPictures()` relies on `p.thumbnailAt` being present on `PackageResponse` for packages to be tracked.
- The static method `foldersOf` assumes a specific structure for `PackageInstallResponse` to construct paths (`${PACKAGES_DIR}/${install.folder}`, `${SCRIPT_PACKAGES_DIR}/${install.folder}`).

## Configuration
No configuration.
