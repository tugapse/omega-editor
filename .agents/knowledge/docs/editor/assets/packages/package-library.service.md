# PackageLibraryService (`src/editor/assets/packages/package-library.service.ts`)

This service manages the state of available packages in the library and how they relate to the packages currently installed within the open project.

## Look here to
- How to force a complete refresh of the package library and installed packages?
- Where is the logic to determine if a package is 'outdated' versus 'current'?
- How to calculate the contents of a package based on selected assets and installed project copies?
- What steps are required to save the current project files as a new or updated package?
- How does the service handle loading and updating package pictures?

## Not here
- The structure of package data models: defined in [app/api/models/package.models.md](/app/api/models/package.models.md).
- The API calls for listing or installing packages: handled by [app/api/services/package.service.md](/app/api/services/package.service.md).
- The mechanism for retrieving raw asset content: provided by [app/api/services/asset.service.md](/app/api/services/asset.service.md).
- The logic for synchronizing project state: managed by [editor/core/project-sync.service.ts](/editor/core/project-sync.service.ts).

## How it works
### Refreshing Library and Installed State
1. `refresh()` is called to update the package state.
2. It concurrently calls `this.api.list()` to get all available packages and `this.api.installed(project)` to get installed versions for the current project.
3. If the project ID changes during the call, it exits early.
4. The results update `this.packages` and `this.installs`.
5. `loadPictures(packages)` is called to synchronize picture data.

### Determining Package State
1. `state(item)` checks if an install record exists for the package ID in `this.installs()`.
2. If no install exists, it returns `'absent'`.
3. If an install exists, it compares `install.version` against `item.version` to return `'outdated'` or `'current'`.

### Calculating Package Contents
1. `contents(chosen)` first determines the project's installed copy using `installedAt(chosen)`.
2. It constructs a list of entries (`entries`) combining the user's `chosen` assets and any folders found from the installed package copy (`both`).
3. It uses `new PackageContentsFinder(...)` to find the files corresponding to these entries, fetching content via `this.assets.getTextAssetContent`.

### Saving a Package
1. `save()` checks if a package with the given `name` already exists using `this.named(name)`.
2. It calls `this.api.publish()` if the package exists, or `this.api.create()` otherwise, using the provided files and description.
3. It asynchronously calls `takePicture()` for the newly saved package.
4. Finally, it calls `this.refresh()` to update the local state.

### Installing a Package
1. `install(item)` wraps the operation in `this.sync.own()` to ensure synchronization.
2. It calls `this.api.install(project, item.id)`.
3. Upon success, it refreshes both the explorer and the package library state.
4. It checks if the installed package contains scripts or if the explorer detects scripts within its folders; if so, `this.explorer.buildScripts()` is called.

## Changing it
### Modifying Package State Logic
1. Update the comparison logic inside `state(item)` if the definition of 'current' or 'outdated' needs to change.
2. Ensure that `this.installs` is correctly populated during `refresh()` to reflect the new state.

### Altering Package Content Discovery
1. Modify `contents(chosen)` if the definition of what constitutes a package's contents needs to include or exclude certain asset types or paths.
2. If the path resolution logic in `PackageLibraryService.foldersOf` needs adjustment, update that static method.

## Contracts & pitfalls
- The `refresh()` method relies on `this.projectId()` being stable during the asynchronous API calls; if the project changes mid-refresh, the results might be inconsistent.
- `this.installs` map is cleared in the constructor's `effect` when `projectId()` changes, ensuring state resets correctly upon project switch.
- `takePicture()` uses `console.warn` for picture generation failures; this failure does not halt the package save operation.
- `contents()` assumes `this.projectId()` will be truthy when called, as it is used to fetch asset content.

## Configuration
No configuration.
