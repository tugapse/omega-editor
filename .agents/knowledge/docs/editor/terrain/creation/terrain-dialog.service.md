# TerrainDialogService (`src/editor/terrain/creation/terrain-dialog.service.ts`)

This service manages the user prompts (dialogs) for initiating terrain creation, handling both general terrain options and heightmap-specific configuration requests.

## Look here to
- How do I trigger the "New terrain" creation prompt?
- Where is the state for the currently open terrain creation dialog stored?
- How should I handle the user response after they cancel the terrain creation prompt?
- How do I start the heightmap configuration dialog using existing heightmap data?
- What are the default options used when initiating a heightmap creation dialog?

## Not here
- The structure of the terrain options themselves: defined in [editor/terrain/creation/terrain-factory.md](/editor/terrain/creation/terrain-factory.md).
- The definition of loaded heightmap data: found in [editor/terrain/heightmap/heightmap-file.service.md](/editor/terrain/heightmap/heightmap-file.service.md).
- The specific defaults for heightmap terrain options: defined in [editor/terrain/heightmap/heightmap-terrain.md](/editor/terrain/heightmap/heightmap-terrain.md).

## How it works
### Initiating Terrain Creation Prompt
1. Call `ask()`: This clears any previous resolution, sets the `request` signal to the `last` known options (or defaults), and returns a Promise waiting for a response.
2. Wait for response: The caller awaits the Promise returned by `ask()`.
3. Call `respond(options)`: The caller invokes this with the user's input (or `null` if cancelled). This updates `last` if options are provided, sets `request` to `null`, and resolves the waiting Promise.

### Initiating Heightmap Creation Prompt
1. Call `askHeightmap(loaded)`: This clears any previous resolution, sets the `heightmapRequest` signal using the provided `loaded` data and defaults from `HeightmapTerrain.defaults(loaded)`, and returns a Promise waiting for a response.
2. Wait for response: The caller awaits the Promise returned by `askHeightmap()`.
3. Call `respondHeightmap(answer)`: The caller invokes this with the user's input (or `null` if cancelled). This sets `heightmapRequest` to `null` and resolves the waiting Promise.

## Changing it
### Modifying default terrain options
1. Update the `NEW_TERRAIN_DEFAULT` object in [editor/terrain/creation/terrain-factory.md](/editor/terrain/creation/terrain-factory.md).
2. If the change affects how the `last` state is initialized, ensure `TerrainDialogService` correctly uses the new defaults when `ask()` is called.

### Changing heightmap defaults
1. Modify the `HeightmapTerrain.defaults()` logic in [editor/terrain/heightmap/heightmap-terrain.md](/editor/terrain/heightmap/heightmap-terrain.md).
2. This change will automatically propagate to the `heightmapRequest` signal when `askHeightmap()` is called.

## Contracts & pitfalls
- The `ask()` and `askHeightmap()` methods return a Promise that must be resolved exactly once by the corresponding `respond()` or `respondHeightmap()` method, or the Promise will hang.
- The `last` state in `TerrainDialogService` is only updated upon a successful call to `respond()`, not when the dialog is opened via `ask()`.
- `respond()` and `respondHeightmap()` must be called with `null` if the user cancels the dialog, as this is the expected signal for cancellation.

## Configuration
No configuration.
