# TerrainBiomeEditor (`src/editor/inspectors/terrain-inspector/components/biome-editor/terrain-biome-editor.ts`)

This component manages the UI and logic for editing biome configurations within the terrain inspector, handling visual previews of biome distribution.

## Look here to
- How to trigger a visual update of the biome map or bar after changing a biome setting?
- Where is the logic to add or remove a biome definition in the current terrain state?
- How to modify specific properties (like 'upTo', 'trees', 'grass') of an existing biome?
- What controls the visibility of the biome configuration panel?
- How to hook into the preview rendering process when the component initializes?

## Not here
- The definition of biome properties or the core terrain generation logic: found in [editor/scene/terrain-generator.md](/editor/scene/terrain-generator.md).
- The implementation of the ChipToggleList component: found in [editor/components/inspector-components/chip-toggle-list/chip-toggle-list.md](/editor/components/inspector-components/chip-toggle-list/chip-toggle-list.md).
- The logic for applying range fills to input elements: found in [editor/directives/range-fill.directive.md](/editor/directives/range-fill.directive.md).

## How it works
### Initializing and Subscribing to State Changes
1. The component initializes, setting up subscriptions to `state.previewChanged$` in `ngOnInit`.
2. When the component's canvas elements (`biomeBarEl` or `biomeMapEl`) are attached via `@ViewChild`, `schedulePreview()` is called.
3. `schedulePreview()` uses `requestAnimationFrame` to call `drawPreview()`.
4. `drawPreview()` checks for valid state (`this.state.biomes` and `this.state.terrain.grid.count`); if valid, it calculates the area, gets biome overrides, and calls `reliefPreview` and `biomeBar` to draw the map and bar onto the respective canvas elements, finally calling `this.cdr.detectChanges()`.

### Editing a Biome Field Value
1. A user interacts with a field, triggering `setBiomeField(f, e)`.
2. The input value is parsed to a number `v`.
3. If the state has biomes and `v` is finite, `this.state.biomes` is updated by cloning the current options and setting the specific field `f.key` to `v`.
4. `this.state.requestPreview()` is called to trigger a redraw.

### Adding or Removing a Biome
1. To add a biome, `addBiome()` is called, which updates `this.state.biomes` using `addBiome` from the terrain generator, updates `this.state.openBiomes`, and requests a preview.
2. To remove a biome, `removeBiome(k)` is called. This filters out the index `k` from `this.state.openBiomes` and updates `this.state.biomes` using `removeBiome`. It also adjusts other open biome indices if necessary and requests a preview.

## Changing it
### Modifying Biome Field Input Handling
1. Update the logic within `setBiomeField` if input parsing needs to change (e.g., handling non-numeric input differently).
2. Ensure `this.state.requestPreview()` is called after any state mutation to reflect changes visually.

### Changing Biome Preview Rendering
1. Modify `drawPreview()` to use different rendering functions or parameters when calling `reliefPreview` or `biomeBar`.
2. If the canvas dimensions need to be dynamic, update the logic in the `@ViewChild` setters to capture new dimensions and call `schedulePreview()`.

## Contracts & pitfalls
- The component relies heavily on `TerrainInspectorStateService` to hold the authoritative state (`this.state.biomes`, `this.state.layers`, etc.).
- `setBiomeField` assumes the input element value can be parsed to a finite number; invalid inputs are silently ignored.
- `removeBiome` modifies `this.state.openBiomes` by remapping indices greater than the removed index `k`; this index shifting must be accounted for by any calling code.
- The preview rendering relies on `this.state.terrain.grid.count` being available and the canvas elements being correctly initialized via `@ViewChild`.

## Configuration
No configuration.
