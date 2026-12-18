# BuildForm (`src/app/components/home/project-dialogs/build-dialog/build-form.ts`)

This file manages the state and validation logic for the build dialog, determining which scenes and assets are included in a project build based on project data and user selections.

## Look here to
- determine the initial set of scenes and files available for building.
- check if the entered `version` string adheres to the required format.
- find the calculated starting scene ID for the build based on exclusions and user selection.
- get the final `GameBuildOptions` object required to initiate the build process.
- see how the initial `excluded` and `included` sets are populated from `BuildSettings`.

## Not here
- The definition of `ProjectResponse` or `BuildAsset` structures ([omega-api.models.md](/api/models/omega-api.models.md)).
- The logic for filtering assets into scenes vs. general files ([game-build/game-assets.ts](/game-build/game-assets.md)).
- The service responsible for executing the build using the generated options ([game-build/game-build.service.md](/game-build/game-build.service.md)).

## How it works
### Initialization Flow
1. The `BuildForm` constructor receives `ProjectResponse`, `BuildAsset[]`, `BuildSettings`, and `defaultBackground`.
2. Scenes are derived by filtering `BuildAsset`s using `GameAssets.isScene` and sorting them.
3. Files are derived by filtering assets that are neither scenes nor editor-only, mapping them to `BuildFile` structure, and sorting them.
4. `excluded` and `included` sets are initialized by checking which assets from the input `files` array match the lists in `settings.excludedScenes` and `settings.include`.
5. `version`, `background`, and `pickedStart` signals are set using values from `project.settings` or provided defaults.

### Calculating Start Scene Flow
1. The `start` computed property first filters scenes to create `inGame` (excluding those in `excluded`).
2. It checks if `pickedStart` holds an ID that exists within the `inGame` scenes.
3. If a match exists, that ID is returned; otherwise, the ID of the first scene in `inGame` is returned, or `null` if no scenes remain.

### Generating Build Options Flow
1. The `options()` method gathers the current state from the signals (`version()`, `background()`, `included()`) and the derived scene list (`inGame()`).
2. It constructs and returns a `GameBuildOptions` object containing the project ID, name, version, background, list of scene IDs, the determined `startScene`, and the current list of included assets.

## Changing it
### Modifying initial scene/file filtering logic
1. Update the filtering logic within the `BuildForm` constructor where `this.scenes` and `this.files` are populated.
2. Ensure that any changes to asset classification (scene vs. file) are reflected in `src/game-build/game-assets.ts`.
3. If the filtering criteria change, update the expected structure of `BuildAsset` in `src/api/models/omega-api.models.ts`.

### Changing how build options are finalized
1. Modify the `options()` method in `BuildForm` to include or exclude specific data points from the returned `GameBuildOptions`.
2. If the required data structure changes, update the definition of `GameBuildOptions` in `src/game-build/game-build.service.ts`.

## Contracts & pitfalls
- The `start` computed property relies on `inGame` having at least one scene; if all scenes are excluded, `start` will be `null`.
- The `options()` method assumes `this.start()` will not be null when called, as it uses the non-null assertion operator (`!`).
- The `BuildForm.toggled` static method implements a toggle behavior: if the ID is present, it is removed; if absent, it is added.
- The constructor assumes that assets referenced in `settings.excludedScenes` and `settings.include` are present in the input `files` array to correctly initialize the sets.

## Configuration
No configuration.
