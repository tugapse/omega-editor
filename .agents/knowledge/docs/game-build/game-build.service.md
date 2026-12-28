# GameBuildService (`src/game-build/game-build.service.ts`)

This service orchestrates the entire process of compiling a project's assets, scripts, and configuration into a single, playable game package (ZIP file) suitable for web deployment.

## Look here to
- How to trigger a full game build given project options and a cancellation signal.
- Where to find the logic for compiling project scripts and visual scripts into a single bundle.
- How to load or save the project's build settings (`BuildSettings`).
- What assets are considered 'unused' after a build is complete.
- How to handle missing scene files during the build process.

## Not here
- The specific content of project settings or quality profiles: handled by [editor/project/project-settings-document.md] and [editor/quality/quality-document.md].
- The low-level HTTP fetching of player assets: handled by [app/app-url.md].
- The definition of asset types or paths: found in [src/game-build/game-assets.ts] and [src/game-build/game-format.ts].

## How it works
### Building the game
1. Check if `options.scenes` is empty; if so, throw `BuildError`.
2. Call `compile(projectId)` to generate bundled scripts, which may throw `BuildError` on compilation failure.
3. Call `listFiles(projectId)` to get all project assets.
4. Use `AssetClosure.collect` to gather content for all required assets (scenes + includes), checking for cancellation via `GameBuildService.check(signal)` during content fetching.
5. Check if any scene asset required by `options.scenes` was not collected in the closure; if so, throw `BuildError`.
6. Call `readSound`, `readQuality`, and `readProjectSettings` to load project metadata.
7. Initialize `GameZip` and use `GamePackager.manifest` to create the build manifest using collected assets and metadata.
8. Call `addPlayer` to fetch and include the necessary player HTML and files from the application URL.
9. If scripts were compiled (`scripts !== null`), add the bundled script file.
10. Call `addAssets` to download and add all required project assets into the zip package concurrently using `DOWNLOADS` workers.
11. Call `zip.finish(manifest)` to finalize the ZIP blob.
12. Return the `GameBuildResult`, including warnings and a list of unused files.

### Compiling Scripts
1. Concurrently read code scripts via `code.readScripts(projectId)` and visual scripts via `visualScripts.readCompiledScripts(projectId)`.
2. If no scripts or visual scripts exist, return `null`.
3. Iterate over visual scripts: if compilation fails (`vs.code === null`) or if a path conflicts with an existing code script, throw `BuildError`.
4. Bundle all collected script contents using `compiler.bundle(files, ENTRY_SCRIPT, { production: true })`.
5. If bundling succeeds without errors, return the compiled code; otherwise, throw `BuildError` detailing the first compilation error.

### Reading Project Settings
1. Find the project settings file using `ProjectSettingsDocument.find(files)`.
2. If not found, return `null`.
3. Read the file content via `api.getTextAssetContent` and attempt to parse it using `ProjectSettingsDocument.read()`; catch errors and throw `BuildError` if unreadable.

### Reading Quality Profiles
1. Find the quality document file using `QualityDocument.find(files)`.
2. If not found, return `null`.
3. Read the file content via `api.getTextAssetContent` and attempt to parse it using `QualityDocument.read()`; catch errors and throw `BuildError` if unreadable.

## Changing it
### Changing the number of concurrent asset downloads
1. Modify the constant `DOWNLOADS` at the top of the file to adjust the concurrency limit.

### Changing how build settings are loaded or saved
1. To change the default settings, modify `DEFAULT_BUILD_SETTINGS` in [src/game-build/build-settings-file.ts].
2. To change the file path or name, modify constants `BUILD_SETTINGS_DIR` and `BUILD_SETTINGS_FILE` in [src/game-build/build-settings-file.ts].

### Altering the asset packaging structure
1. To change the directory structure where assets are placed in the final zip, modify constants `GAME_DIR` and `SCRIPTS_FILE` in [src/game-build/game-format.ts].

## Contracts & pitfalls
- The `build` method relies on `AssetClosure.collect` to successfully retrieve content for all scenes specified in `options.scenes`; failure to do so results in a `BuildError`.
- The `compile` method strictly enforces that visual script paths do not conflict with code script paths, throwing `BuildError` upon conflict.
- The `build` method relies on `GamePackager.manifest` to correctly interpret the structure of `scripts` (null vs. string) and `scenes` (array of IDs).
- If `addAssets` fails due to a download error, it throws `BuildError`, which aborts the entire build process.

## Configuration
No configuration.
