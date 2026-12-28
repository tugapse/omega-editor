# BuildForm (`app/components/home/project-dialogs/build-dialog/build-form.ts`)

Manages the state and user-driven selection logic for the game build configuration dialog, specifically handling scene inclusion, start scene selection, and build versioning.

## Look here to
- change the logic for determining the default start scene
- modify which asset types appear in the included files list
- update the regex validation for the game version number
- change how scenes are filtered or sorted in the build UI
- debug why a scene is incorrectly appearing as the starting scene

## Not here
- Fetching actual project files: handled by [game-build/game-assets.ts](/game-build/game-assets.md).
- Executing the actual build process: handled by [game-build/game-build.service.ts](/game-build/game-build.service.md).
- Serialization of the build configuration: the `BuildSettings` interface is defined in [game-build/build-settings-file.ts](/game-build/build-settings-file.md).

## How it works

### Initializing the form
1. The constructor filters the provided `files` list into `scenes` and `files` (non-scene assets), excluding any marked as editor-only via [game-build/game-assets.ts](/game-build/game-assets.md).
2. It initializes `excluded` and `included` signals by filtering the loaded `settings` against currently existing files to prevent stale references.
3. Sets default signals for `version`, `background`, and `pickedStart` using data from the `project` or `settings`.

### Calculating effective build state
1. `inGame` computes the list of active scenes by filtering out any IDs present in the `excluded` signal.
2. `start` determines the effective starting scene by looking for the `pickedStart` ID within `inGame`; if absent, it falls back to the first scene that is not the `loadingScene` or the first scene available.

## Changing it
### Adding a new build property
1. Define the property as a `signal` or `computed` in `BuildForm`.
2. Update the `options()` method to map the property into the `GameBuildOptions` object for the build service.
3. Add the property to the `settings()` return object if it needs to be persisted in the `BuildSettings` file.

## Contracts & pitfalls
- The `start` computed property assumes that at least one scene exists; if no scenes are present, it returns `null`, causing `valid` to be false.
- The `toggled` helper method performs an immutable-style update by creating a new `Set` on every change, ensuring signal change detection triggers correctly.
- Version strings are strictly enforced by the `VERSION` regex (`X.Y.Z`); non-compliant strings prevent the build from being marked as `valid`.
- When modifying filtering logic in the constructor, ensure the `exists` check is maintained to prevent `excluded` or `included` sets from containing IDs that no longer exist in the project.

## No configuration.
