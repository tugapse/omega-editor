# GameBuildService (`game-build/game-build.service.ts`)

This service is responsible for compiling a project's scripts and packaging all necessary assets, including scenes and configuration, into a single deployable ZIP file for web serving.

## Look here to
- How to trigger a full game build process given project options?
- Where to find the logic for compiling project scripts into a single bundle?
- How to load or save the project's build settings (`BuildSettings`)?
- What are the required inputs (`GameBuildOptions`) for the `build` method?
- How are assets downloaded and added to the final ZIP during the build?
- Where is the logic to check if required scene files are present in the build?

## Not here
- The specific implementation of asset retrieval from the backend: handled by [app/api/services/asset.service.md].
- The structure of the final game player files and HTML template: handled by [app/app-url.md] and related modules.
- The details of script compilation: handled by [code-editor/browser-compiler.service.md].
- The definition of build settings structure: handled by [game-build/build-settings-file.md].

## How it works
### Building the game
1. Check if `options.scenes` is empty; if so, throw `BuildError`.
2. Call `compile(projectId)` to generate the script bundle, updating progress.
3. Call `listFiles(projectId)` to get all project assets.
4. Use `AssetClosure.collect` to gather content for all scenes and included assets, updating progress as files are read.
5. Check if any scene asset listed in `options.scenes` is missing from the collected assets; if so, throw `BuildError`.
6. Call `readSound(projectId, files)` to load sound settings.
7. Initialize `GameZip` and attempt to build the package within a `try` block.
8. Generate the `manifest` using `GamePackager.manifest`, incorporating script status and sound settings.
9. Call `addPlayer` to fetch and add the necessary player HTML and files from the application URL.
10. If scripts exist (`scripts !== null`), add the compiled script bundle to the zip using `GAME_DIR + SCRIPTS_FILE`.
11. Call `addAssets` to concurrently download and add all required assets to the zip.
12. Call `zip.finish(manifest)` to create the final `Blob`.
13. Return `GameBuildResult` containing the zip, file count, warnings, and unused file paths.
14. If any step fails, the `catch` block calls `zip.abort()` and re-throws the error.

### Compiling scripts
1. Call `code.readScripts(projectId)` to get script definitions.
2. If no scripts are found, return `null`.
3. Bundle the scripts using `compiler.bundle(files, ENTRY_SCRIPT, { production: true })`.
4. If bundling succeeds and no errors are present, return the compiled `code`.
5. If errors exist, throw `BuildError` detailing the first compilation error.

### Reading sound settings
1. Find the sound settings file among project assets using `PROJECT_SOUND_PATH`.
2. If the file is not found, return default settings via `SoundSettingsReader.read(null)`.
3. If found, read the asset content, attempt to parse it as JSON, and return settings via `SoundSettingsReader.read()`; otherwise, return defaults.

### Adding assets to zip
1. Initialize a queue with all assets from `closure.assets`.
2. Use `Promise.all` over `DOWNLOADS` workers, where each worker processes items from the queue.
3. Each worker attempts to add the asset to the zip using `closure.texts.get(asset.id)` if available, or calls `download(projectId, asset)` if not.
4. Progress is reported based on the number of assets processed out of the total.

## Changing it
### Modifying the asset download concurrency limit
1. Change the constant `DOWNLOADS` at the top of the file to the desired number.

### Changing the script entry point or build flags
1. Modify the `ENTRY_SCRIPT` constant imported from [code-editor/script-paths.ts].
2. Adjust the options passed to `compiler.bundle` within `compile()` if different build flags are required.

### Altering how sound settings are loaded
1. Modify the logic inside `readSound` to use a different reader or parsing mechanism instead of `SoundSettingsReader.read(JSON.parse(text))`.

## Contracts & pitfalls
- The `build` method relies on `AssetClosure.collect` to successfully retrieve content for all scenes; failure to find content results in a `BuildError`.
- The `build` method requires `options.scenes` to be non-empty, otherwise it throws `BuildError`.
- The `addAssets` method uses a fixed concurrency limit (`DOWNLOADS = 6`); increasing this may impact network stability.
- The `GamePackager.manifest` relies on `GameAssets.scenes()` correctly filtering assets based on scene inclusion.

## Configuration
No configuration.
