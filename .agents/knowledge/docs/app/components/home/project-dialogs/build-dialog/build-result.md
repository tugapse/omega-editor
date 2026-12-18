# BuildResult (`src/app/components/home/project-dialogs/build-dialog/build-result.ts`)

This component displays the outcome of a project build, including success status, warnings, and unused assets.

## Look here to
- display the final status of a build after it has run
- show a list of warnings generated during the build process
- list the paths of assets that were left out or unused by the build
- determine the size of the resulting build artifact

## Not here
- The logic for performing the actual build: found in [game-build/game-build.service.md].
- The definition of what constitutes a build result: defined by `GameBuildResult` in [game-build/game-build.service.md].
- Internationalization strings: managed by `scoped` from [i18n/i18n.md].

## How it works
### Rendering the Build Result
1. The component receives `result` (a `GameBuildResult`) and `fileName` (string) via inputs.
2. It renders a success checkmark icon and a translated status message using `tr('status.built', ...)` which incorporates the file name, size (formatted via `formatBytes`), and file count from `result()`.
3. It conditionally renders a warnings section if `result().warnings.length` is greater than zero, displaying each warning message.
4. It conditionally renders an unused assets section if `result().unused.length` is greater than zero, listing each path in a details element.

## Changing it
### Modifying how build size is displayed
1. Update the `formatBytes` method reference if a different byte formatting utility is required.
2. Ensure the `AssetFormat.bytes` utility in [editor/assets/explorer/asset-format.md] supports the desired output format.
3. Verify that the `GameBuildResult` structure passed in contains the correct `zip.size` property.

### Changing the UI structure for warnings
1. Modify the template structure within the `@Component` decorator.
2. Ensure the translated keys used (`'title.warnings'`) are updated in the localization files managed by [i18n/i18n.md].
3. Confirm that the `result().warnings` array structure matches expectations for iteration.

## Contracts & pitfalls
- The `result` input must always be provided and must conform to the structure defined in `GameBuildResult` from [game-build/game-build.service.md].
- The `fileName` input must be a valid string for display purposes.
- The component relies on `AssetFormat.bytes` to correctly format the size property from `GameBuildResult`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning updates must trigger by changing the input references (`result` or `fileName`).

## Configuration
No configuration.
