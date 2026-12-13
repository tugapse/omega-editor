# TerrainDialogService (`src/editor/services/terrain-dialog.service.ts`)

This service manages the state and interaction flow for dialogs related to creating new terrain, both from scratch and from a heightmap.

## Look here to
- How to trigger the "New terrain" creation dialog and retrieve the user's input.
- How to initiate the heightmap conversion dialog, providing a `LoadedHeightmap`.
- Where to set the default options for a new terrain creation request.
- How to handle the cancellation of either the new terrain or heightmap dialogs.

## Not here
- The definition of `LoadedHeightmap` or `HeightmapTerrainOptions` (see [editor/scene/terrain-factory.md](/editor/scene/terrain-factory.md)).
- The logic for what happens *after* the options are received (terrain generation logic).

## How it works
### Requesting New Terrain Options
1. Call `ask()`: This clears any previous resolution, sets the `request` signal to the stored `last` options, and returns a Promise waiting for resolution.
2. Call `respond(options)`: This sets the `request` signal to `null`, captures the stored resolver, and executes it with the provided `options`. If `options` is present, it updates the internal `last` state.

### Requesting Heightmap Conversion
1. Call `askHeightmap(loaded)`: This clears any previous heightmap resolution, sets the `heightmapRequest` signal using the provided `loaded` heightmap and default options, and returns a Promise waiting for resolution.
2. Call `respondHeightmap(answer)`: This sets the `heightmapRequest` signal to `null`, captures the stored resolver, and executes it with the provided `answer`.

## Changing it
### Modifying the default options for new terrain
1. Update the initial state of `this.last` within `ask()` if you want to change the default options presented when the dialog is first opened.
2. If the default options should change based on context, modify the logic within `ask()` to derive the initial state instead of relying solely on `this.last`.

### Changing the heightmap options provided to the dialog
1. Modify the call to `defaultHeightmapOptions(loaded)` inside `askHeightmap()` to incorporate custom logic or parameters before setting the `heightmapRequest` signal.

## Contracts & pitfalls
- The `ask()` and `askHeightmap()` methods return a Promise that resolves only once, based on the corresponding `respond()` or `respondHeightmap()` call.
- If `respond()` or `respondHeightmap()` is called without a corresponding `ask()` or `askHeightmap()` call, the resolution will be lost or fail silently.
- The `last` state is used as the default for the next call to `ask()`, meaning user choices are persisted across sessions until explicitly overridden.

## Configuration
No configuration.
