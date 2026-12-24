# GameBuildService (`src/game-build/game-build.service.ts`)

This service is responsible for compiling a complete, playable game package (a ZIP file) from project assets, scripts, and configuration files within the browser environment.

## Look here to
- How do I trigger a full game build process with specific scenes and assets?
- Where can I find the logic for compiling project scripts into a single bundle?
- How are build settings loaded or saved for a project?
- What are the failure modes when a required scene file is missing during the build?
- How are external player assets (like index.html and player files) fetched and packaged?

## Not here
- The specific structure of `BuildAsset` or `GameBuildOptions`: defined in this file, but their contents are used by other services.
- The implementation details of asset retrieval: handled by the asset service ([app/api/services/asset.service.md]).
- The logic for generating the final HTML page: handled by `GamePackager.page` which uses templates from [app/app-url.md].
- The definition of build settings structure: defined in `./build-settings-file.ts`.

## How it works
### Building the game
1. `build` is called with `GameBuildOptions`, `AbortSignal`, and a progress callback.
2. Checks if `options.scenes` is empty; throws `BuildError` if so.
3. Progress is updated to "compiling scripts".
4. `compile` is called to generate the bundled script code.
5. `AssetClosure.collect` gathers all necessary assets (scenes, included assets) by fetching their content via `this.api.getTextAssetContent` for each required asset, while checking the `signal` periodically.
6. Checks if any scene asset required by `options.scenes` is missing from the collected assets; throws `BuildError` if found.
7. `readSound`, `readQuality`, and `readProjectSettings` are called to load project-specific configurations from assets.
8. A `GameZip` is initialized.
9. `GamePackager.manifest` is called using build options and collected assets to create the manifest structure.
10. `addPlayer` fetches the player's `index.html` and associated files from the application URL ([app/app-url.md]) and adds them to the zip.
11. If scripts were compiled, the bundled script code is added to the zip.
12. `addAssets` concurrently downloads and adds all required project assets to the zip, respecting the `DOWNLOADS` limit.
13. `zip.finish(manifest)` creates the final `Blob`.
14. The result containing the `zip` Blob, file count, warnings, and unused file paths is returned.

### Compiling scripts
1. `readScripts` fetches all scripts for the project.
2. If no scripts exist, returns `null`.
3. Scripts are mapped into a `Map` of path to content.
4. `this.compiler.bundle` is called to bundle the scripts using `ENTRY_SCRIPT` with production settings.
5. If bundling succeeds and no errors are present, the resulting code is returned.
6. If errors exist, the first error is used to throw a `BuildError`.

### Reading Sound Settings
1. Finds the sound settings asset file.
2. If found, retrieves its content and attempts to parse it as JSON; falls back to `SoundSettingsReader.read(null)` on failure.

### Reading Project Settings
1. Finds the `ProjectSettingsDocument` asset file.
2. If found, retrieves content and attempts to parse it using `ProjectSettingsDocument.read`; throws `BuildError` on unreadable file.

### Reading Quality Profiles
1. Finds the `QualityDocument` asset file.
2. If found, retrieves content and attempts to parse it using `QualityDocument.read`; throws `BuildError` on unreadable file.

### Adding Player Files
1. Fetches `files.json` from the base player URL using `this.http.get`.
2. Fetches the main template file and all listed player files concurrently using `this.http.get` with `responseType: 'text'` or `'arraybuffer'`.
3. The main template is passed to `GamePackager.page` to generate the final HTML content, which is added to the zip as `index.html`.
4. All other player files are added to the zip using their paths from `files.json`.

### Adding Assets
1. Initializes a queue with all assets from `AssetClosure`.
2. Uses `Promise.all` over `DOWNLOADS` workers to process the queue concurrently.
3. Each worker iteratively shifts assets from the queue.
4. If the asset is not already in the zip, it checks `closure.texts` for cached content; otherwise, it calls `this.download` to fetch the raw asset content.
5. Progress is updated based on the number of assets processed.

## Changing it
### Changing the number of concurrent asset downloads
1. Modify the `DOWNLOADS` constant at the top of the file.
2. This affects the concurrency limit in `addAssets`.

### Modifying how unused files are reported
1. Update the logic within the `warnings` method to include or exclude specific asset types from the `unused` calculation.
2. Ensure `GameAssets.isScene` and `GameAssets.isEditorOnly` correctly classify assets if their definitions change.

### Changing the script compilation entry point
1. Update the `ENTRY_SCRIPT` constant imported from [code-editor/script-paths.ts] if the main entry script path changes.
2. This requires verifying the corresponding configuration in the project settings if it's user-defined.

## Contracts & pitfalls
- The build process relies heavily on the `AbortSignal` being checked via `GameBuildService.check(signal)` at critical points; failure to check can lead to infinite loops or incomplete builds if the signal is aborted externally.
- `AssetClosure.collect` assumes that if an asset ID is listed in `options.scenes` or `options.include`, its content can be retrieved via `this.api.getTextAssetContent`.
- `GamePackager.manifest` expects `scripts` to be either a string (the bundled code) or `null`. Passing an empty string or undefined will cause issues.
- If `readProjectSettings` or `readQuality` fails to parse content, it throws a `BuildError`, preventing the build from proceeding with potentially incomplete settings.

## Configuration
No configuration.
