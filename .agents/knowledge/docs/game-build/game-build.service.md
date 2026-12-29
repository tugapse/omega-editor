# GameBuildService (`src/game-build/game-build.service.ts`)

This service is responsible for compiling a complete, playable game package (a ZIP file) from a project's assets, scripts, and settings, executing the entire build process client-side.

## Look here to
- How to initiate a full game build given project options and a cancellation signal.
- Where to find the logic for determining which scenes must be included in the final build.
- How to read and apply the project's build settings from assets.
- What to do if scripts fail to compile during the build process.
- How to download and package all necessary game assets into the final ZIP.

## Not here
- The specific structure or content of the compiled game assets (e.g., `GameZip`, `GamePackager`).
- The definition of project settings or quality profiles; these are read by this service ([editor/project/project-settings-document.md], [editor/quality/quality-document.md]).
- The low-level HTTP fetching of player files, which is handled by the `HttpClient` integration ([app/app-url.md]).

## How it works
### Building the game
1. Check if `options.scenes` is empty; if so, throw `BuildError`.
2. Call `readScripts(projectId)` to gather all project scripts (code and visual).
3. Call `listFiles(projectId)` to get all project assets.
4. Call `readProjectSettings(projectId, files)` to load project configuration.
5. Call `withLoadingScreen(options.scenes, project, files)` to potentially add the loading scene to the list of scenes.
6. Call `collect(...)` to recursively determine all required assets (scripts and files) based on scene dependencies.
7. Call `readSound(projectId, files)` and `readQuality(projectId, files)` to load supplementary settings.
8. Initialize `GameZip` and use `GamePackager.manifest` to create the build manifest using collected data.
9. Call `addPlayer(zip, ...)` to fetch and include the game player files.
10. Call `addAssets(zip, ...)` to download and add all required project assets into the zip, respecting `DOWNLOADS` concurrency limit.
11. Call `zip.finish(manifest)` to finalize the blob, returning the `GameBuildResult`.

### Collecting dependencies
1. The `collect` loop iteratively builds dependency sets using `UsedScripts.of`.
2. In each iteration, `this.compile(used)` runs the script compilation.
3. `AssetClosure.collect` gathers the actual content for the required assets.
4. The loop continues until the set of required scripts stabilizes (`next.size === used.size`).

### Script Compilation
1. `readScripts` fetches scripts from `AssetCodeService` and `VisualScriptFilesService`.
2. It checks for compilation errors in visual scripts and conflicts between code and visual scripts.
3. `compile` calls `this.compiler.bundle` to compile the collected script files. If errors exist, it throws a `BuildError`.

## Changing it
### Modifying how assets are downloaded during build
1. Adjust the `DOWNLOADS` constant at the top of the file to change the concurrency limit.
2. Modify the `work` function inside `addAssets` if the download logic needs to change (e.g., adding custom logging before calling `this.download`).

### Changing the build options structure
1. Update the `GameBuildOptions` interface definition.
2. Update the `build` method signature and ensure all internal calls that consume `options` (like checking `options.scenes`) are adapted.

## Contracts & pitfalls
- The `build` method must be called with a valid `AbortSignal` to allow for cancellation via `GameBuildService.check(signal)`.
- Asset IDs used in `options.scenes` must correspond to existing assets in the project files, or a `BuildError` will be thrown if a scene file is missing.
- The `collect` function relies on the iterative convergence of script dependencies; if dependencies form a cycle that the logic cannot resolve, the build may hang or fail unexpectedly.
- Project settings files (`ProjectSettingsDocument`, `QualityDocument`) must be parsable JSON; failure results in a `BuildError`.

## Configuration
No configuration.
