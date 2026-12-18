# ReliefOptionsSpec (`editor/terrain/relief/relief-options.spec.ts`)

This file contains unit tests verifying the behavior of relief configuration parsing, preset application, biome manipulation, and terrain preview rendering logic.

## Look here to
- verify how `ReliefOptions.from` handles null inputs and partial configuration objects
- check the logic for applying a relief preset while preserving the seed value
- confirm that all numeric fields in presets adhere to the defined min/max ranges
- see how `ReliefOptions.format` displays numerical relief values based on field type
- understand the constraints and flow when using `BiomeEditor` for biome manipulation
- check the rendering logic in `ReliefPreviewRenderer.relief` for color tinting and height spanning
- verify the functionality of `BrushSize.afterWheel` for brush resizing calculations
- examine the conditions under which `FreeCells.of` and `FreeCells.onRay` identify valid terrain cells

## Not here
- The definition or implementation of `ReliefOptions` itself (see `./relief-options`).
- The implementation details of `BiomeEditor` (see `./biome-editor`).
- The implementation of `ReliefPreviewRenderer` (see `./relief-preview-renderer`).
- The implementation of `BrushSize` (see [editor/terrain/tools/brush-size.md](/editor/terrain/tools/brush-size.md)).
- The implementation of `FreeCells` (see [editor/terrain/tools/free-cells.md](/editor/terrain/tools/free-cells.md)).

## How it works
### Testing ReliefOptions Parsing and Presets
1. Call `ReliefOptions.from(null)` to verify it returns `RELIEF_DEFAULT`.
2. Call `ReliefOptions.from({...})` with partial data to ensure missing values default to `RELIEF_DEFAULT`.
3. Call `ReliefOptions.withPreset(..., 'preset_name')` to apply a preset, checking that the seed is preserved.
4. Call `ReliefOptions.matchingPreset(r)` to determine which preset configuration `r` matches.

### Testing Biome Editing Flow
1. Initialize a biome editor using `BiomeEditor.starting()`.
2. Use `BiomeEditor.update(b, index, changes)` to modify biome properties like `upTo` or `trees`.
3. Use `BiomeEditor.add(b)` or `BiomeEditor.remove(b, index)` to change the biome list size, ensuring constraints are met.
4. Use `BiomeEditor.toggleLayer(b, index, layer, maxLayer)` to modify biome layers, verifying the toggle back to `undefined` state.

### Testing Terrain Preview Rendering
1. Call `ReliefPreviewRenderer.relief({ ...RELIEF_DEFAULT }, area, resolution, biomes)` to generate the preview.
2. Check the resulting `p.rgba` array for correct color tinting based on biome colors.
3. Check the resulting `p.rgba` array dimensions and height range (`p.max - p.min`) to ensure it spans the configured `amplitude`.

### Testing FreeCells Raycasting
1. Instantiate `TerrainBehaviour` with specific grid parameters.
2. Populate the grid heights using `t.grid.add(x, z).heights.fill(value)`.
3. Call `FreeCells.of(t)` to find adjacent cells.
4. Call `FreeCells.onRay(cells, startPoint, direction)` to test ray intersection, verifying the hit cell and distance `t`.

## Changing it
### Adjusting Default Relief Values
1. Modify the constants defined in `./relief-options` (e.g., `RELIEF_DEFAULT`).
2. Update the assertions in `it('fills what a terrain saved with the defaults, ignoring junk')` to expect the new default values.

### Modifying Preset Behavior
1. Change the values within the `RELIEF_PRESETS` array in `./relief-options`.
2. Update the expected values in `it('applies a preset keeping the seed, and recognises it')` to match the new preset settings.

### Changing Biome Constraints
1. Adjust the logic within `BiomeEditor` (in `./biome-editor`) if the constraints (e.g., max four biomes) need to change.
2. Update the assertions in `it('edits biomes keeping their edges in order and the last one at the top')` to reflect the new constraints.

## Contracts & pitfalls
- `ReliefOptions.from` assumes that if an input object is provided, any field not explicitly set will default to `RELIEF_DEFAULT` values, even if the input object contains `NaN` for some fields (which are then overridden by the default).
- `BiomeEditor` relies on the assumption that the biome list size is constrained (tested to be at most four).
- `FreeCells.onRay` requires the input `cells` structure to be correctly populated by `FreeCells.of` for accurate ray intersection testing.
- The `ReliefPreviewRenderer.relief` function expects the biome colors to be defined as RGB arrays (e.g., `[1, 0, 0]`).

## Configuration
No configuration.
