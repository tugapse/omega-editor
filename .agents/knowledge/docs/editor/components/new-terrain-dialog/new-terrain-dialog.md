# NewTerrainDialog (`src/editor/components/new-terrain-dialog/new-terrain-dialog.ts`)

This component renders the user interface for configuring the size and detail parameters when creating a new terrain block.

## Look here to
- How to trigger the dialog and set initial options from the `TerrainDialogService`?
- Where are the constraints like `MAX_NEW_TERRAIN_SIDE` and `MAX_NEW_TERRAIN_CHUNKS` defined and used?
- How to programmatically update the terrain options from an input element change?
- What logic determines if the resulting terrain is considered "heavy" based on chunks and resolution?
- How to handle keyboard shortcuts (Escape/Enter) within the dialog?

## Not here
- The core logic for terrain creation or validation: handled by `clampNewTerrain` in [editor/scene/terrain-factory.md].
- The mechanism for requesting or responding to the dialog: handled by `TerrainDialogService` ([editor/services/terrain-dialog.service.md]).
- Internationalization strings: managed via `scoped` from [i18n/i18n.md].

## How it works
### Initialization and Option Loading
1. The component initializes, setting default options using `NEW_TERRAIN_DEFAULT`.
2. An `effect` runs, checking `this.dialog.request()`. If a request object `r` exists, `this.options` is set using `clampNewTerrain(r)`.

### User Interaction Flow
1. User interacts with inputs, calling `set(key, e)` to update `this.options` after clamping.
2. User clicks a grid picker, calling `pick(x, z)` to update `chunksX` and `chunksZ` in `this.options`.
3. User presses Enter (and it's not a select element), calling `create()`, which calls `this.dialog.respond(clampNewTerrain(this.options()))`.
4. User presses Escape, calling `cancel()`, which calls `this.dialog.respond(null)`.

## Changing it
### Modifying the "Heavy" Terrain Calculation
1. Locate the `heavy` computed property in `NewTerrainDialog`.
2. Adjust the formula `this.count() * (this.options().resolution / 128) ** 2 > 64` to reflect new criteria.
3. Ensure that `NEW_TERRAIN_RESOLUTIONS` in [editor/scene/terrain-factory.md] aligns with the expected resolution values used in the calculation.

### Changing Default Terrain Parameters
1. Modify the default values within `NEW_TERRAIN_DEFAULT` imported from [editor/scene/terrain-factory.md].
2. If the change affects validation limits, update `MAX_NEW_TERRAIN_SIDE` or `MAX_NEW_TERRAIN_CHUNKS` in the same file.

## Contracts & pitfalls
- Input validation relies entirely on `clampNewTerrain` from [editor/scene/terrain-factory.md]; do not bypass this function when setting options.
- The component relies on `TerrainDialogService` to manage the state of the dialog request (`this.dialog.request()`).
- The `set` method assumes the input element's value can be parsed as a `Number`.
- The `onKey` listener only triggers `create()` if the target is not an `HTMLSelectElement`.

## Configuration
No configuration.
