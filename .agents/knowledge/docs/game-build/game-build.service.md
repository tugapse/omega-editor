# GameBuildService (`src/game-build/game-build.service.ts`)

The `GameBuildService` coordinates the packaging of a project into a standalone zip file by orchestrating script compilation, asset dependency collection, project configuration serialization, and browser-based file bundling.

## Look here to
- debug why certain assets are missing or included in the final game bundle
- add new metadata or configuration files to the generated manifest
- change the logic for how scripts are compiled or bundled into the game
- modify the build progress feedback loop during the asset download phase
- fix issues where the loading screen is not correctly included in the build
- investigate build failures related to unreadable project or quality settings

## Not here
- Collecting the dependency tree: done by AssetClosure.
- Formatting the project manifest and zip structure: done by GamePackager.
- Retrieving raw file data from the server: done by [/app/api/services/asset.service.md].
- Bundling scripts in the browser: done by [/code-editor/browser-compiler.service.md].

## How it works

### Building the game
1. **Compilation**: `compile` gathers source and visual scripts, bundles them via `BrowserCompilerService`, and prepares them for injection.
2. **Setup**: The service lists all project files, reads core settings (`ProjectSettings`, `QualityProfileSet`, `SoundSettings`), and identifies the `scenes` to include.
3. **Closure**: `AssetClosure.collect` determines the full graph of required assets, ensuring all referenced files are marked for inclusion.
4. **Manifesting**: A manifest is generated via `GamePackager`, mapping the project structure and metadata to the asset collection.
5. **Packing**: The player engine files are fetched from the server, and the zip is constructed by adding the `index.html` (generated from the manifest), compiled scripts, and all collected assets.
6. **Finalization**: The resulting `Blob` is returned with warnings and a list of unused files.

## Changing it
### Adding new project-wide settings
1. Create a document reader for the new file (similar to `QualityDocument`).
2. Update the `read` logic in `build` to include the new file if present in the project.
3. Pass the parsed result to `GamePackager.manifest` so it is serialized into the final game structure.

### Updating the player template fetch
1. Modify the `addPlayer` method to update the `files.json` request or the template interpolation logic.
2. Ensure the `AppUrl` usage correctly points to the new template location.

## Contracts & pitfalls
- **AbortSignal**: Every critical path in the build flow calls `GameBuildService.check(signal)` to ensure responsiveness to user cancellation; breaking this can cause the browser to hang during large builds.
- **AssetClosure**: This is the source of truth for file inclusion. Logic that defines what is "used" by a scene lives in `AssetClosure`, not here.
- **Concurrent Downloads**: The `DOWNLOADS` constant (set to 6) controls the browser's concurrency when fetching assets; increasing this may hit network request limits or degrade UI responsiveness.
- **Script Conflicts**: The `compile` method strictly enforces that no visual script path conflicts with existing code files; duplicate paths will trigger a `BuildError`.

## Configuration
No configuration.
