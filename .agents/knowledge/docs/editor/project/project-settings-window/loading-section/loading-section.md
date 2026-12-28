# ProjectLoadingSection (`src/editor/project/project-settings-window/loading-section/loading-section.ts`)

This component manages the "Loading screen" configuration within the project settings, allowing users to select a specific scene as the loading screen and toggle which scenes display it during transition.

## Look here to
- Change how the project's loading scene is selected or stored.
- Modify the logic that determines which scenes skip the loading screen.
- Debug why a loading screen scene appears as "gone" or invalid in the UI.
- Update the generation flow when a user clicks the "make" button to create a new loading screen.

## Not here
- Creating the actual loading screen assets: handled by [LoadingScreenService](/editor/loading-screen/loading-screen.service.md).
- Global project settings persistence: handled by [ProjectSettingsService](/editor/project/project-settings.service.md).
- Serialization of the `LoadingSettings` object: handled in [LoadingSettings](/runtime/loading-settings.md).

## How it works

### Initializing and Listing Scenes
1. The component uses an `effect` to track the `SettingsProject.id()`.
2. When the ID changes, it calls `list()`, which fetches assets via [AssetService](/app/api/services/asset.service.md).
3. The results are filtered by `GameAssets.isScene`, sorted by name, and stored in the `scenes` signal.

### Updating Loading Configuration
1. User interactions (picking a scene or toggling "show") trigger `change()`.
2. `change()` constructs a new `LoadingSettings` object and pushes the update to `ProjectSettingsService.change()`.

### Creating a Default Loading Screen
1. The `make()` method invokes `LoadingScreenService.create()`.
2. Upon success, it refreshes the scene list via `list()` and updates the active loading scene via `change()` to immediately reference the new asset.

## Changing it
### Updating validation logic
1. Modify `isScreen()` to change how a scene URI is compared against the current setting.
2. Update `gone()` if the criteria for an "orphaned" loading screen setting needs to be stricter or more permissive.

### Extending the UI controls
1. Add new properties to the `LoadingSettings` object in [LoadingSettings](/runtime/loading-settings.md).
2. Update the `change()` method and the corresponding template to expose the new controls.

## Contracts & pitfalls
- The component relies on `LoadingSettingsData.uri()` to normalize scene IDs before comparing them against `loading.scene` or `loading.without`. Any change to URI formatting must be reflected in [LoadingSettings](/runtime/loading-settings.md).
- The `effect` uses `untracked` to prevent infinite loops when refreshing the scene list.
- `make()` checks `this.current.id()` after the async `create()` call to ensure the user hasn't switched projects while the operation was pending.

## No configuration.
