# TerrainLayersTab (`src/editor/inspectors/terrain-inspector/components/layers-tab/terrain-layers-tab.ts`)

This component manages the display and manipulation of terrain material layers, controlling layer stacking, individual layer properties, and global material blending settings within the terrain inspector.

## Look here to
- How to change the maximum number of terrain layers allowed (`MAX_TERRAIN_LAYERS`).
- Where to modify the logic for when a layer is considered to be in "Custom texture mode" (`isCustomTexture`).
- How to implement a new layer property (e.g., a new blend mode) and ensure it updates the material state.
- How to trigger a terrain recompile when global material settings like `triplanar` are toggled.
- Where to add a new default ground type option to the layer selection dropdown.

## Not here
- The definition of `TerrainLayer` or `GroundKind`: defined in `omega-game-engine`.
- The implementation of texture selection logic: handled via `TextureChoice` from [editor/scene/texture-refs.ts](/editor/scene/texture-refs.md).
- The visual representation of range filling: handled by `RangeFillDirective` from [editor/directives/range-fill.directive.ts](/editor/directives/range-fill.directive.md).
- The core state management service: provided by `TerrainInspectorStateService` from `../../terrain-inspector.state`.

## How it works
### Initializing the Tab
1. The component initializes by accessing `TerrainInspectorStateService` to get the current `layers` and `material`.
2. It sets up internal references to `tr`, `hex`, and `groundOptions()`.

### Modifying Layer Properties
1. To change a numeric layer property (e.g., `tiling`, `normalStrength`): `setLayerNumber` is called, updating the layer object, and then `layerChanged()` is called to notify the state.
2. To change a layer's tint: `setLayerTint` is called, updating the layer's `tint`, and then `layerChanged()` is called.
3. To change a layer's range values (height/slope): `setRange` is called, updating the layer's specific range array, and then `layerChanged()` is called.
4. To change the layer's ground type: `setGround` is called. If the selected value is 'custom', the layer is marked as custom; otherwise, the ground is set, and `layerChanged(true)` is called.
5. To set a custom texture URI: `setLayerTexture` is called, marking the layer as custom and setting the URI, followed by `layerChanged(true)`.
6. To toggle layer auto-placement: `toggleAuto` flips the `auto` flag on the layer and calls `layerChanged()`.

### Managing Layer Stack
1. To add a new layer: `addLayer` checks against `MAX_TERRAIN_LAYERS`. If space exists, a new layer is created using `makeLayer` and pushed to `this.layers`, then `layerChanged(true)` is called.
2. To remove a layer: `removeLayer` checks if more than one layer remains. If safe, the layer is spliced out, the state layer index is adjusted, and `layerChanged(true)` is called.
3. To reorder layers: `moveLayer` swaps two layers in the array, updates `openLayer`, and calls `layerChanged(true)`.

### Modifying Global Material Settings
1. To change a global material number (e.g., `heightBlend`): `setMaterialNumber` updates the corresponding property on `this.material` and calls `layerChanged()`.
2. To toggle triplanar mapping: `toggleTriplanar` flips `this.material.triplanar` and then calls `this.state.terrain.recompile()`.

## Changing it
### Adding a new layer property (e.g., `newProp`)
1. Add a new property key (e.g., `'newProp'`) to the allowed keys in `setLayerNumber`.
2. Implement a new handler method, similar to `setLayerNumber`, to process input for `newProp`.
3. Ensure the new property is accessible and mutable on the `TerrainLayer` object structure defined in `omega-game-engine`.
4. Update the template (`./terrain-layers-tab.html`) to include the UI element for `newProp`.

### Changing the layer addition logic
1. Modify `addLayer` to use a different default ground kind or name instead of relying on `tr('layer.add_name', ...)` and `'sand'`.
2. If the default ground kind changes, update the logic in `setGround` to handle the new default if necessary.

## Contracts & pitfalls
- The `layers` array retrieved from `this.state.layers` is the authoritative source for layer order and content.
- Modifying layer properties via setters (`setLayerNumber`, `setLayerTint`, etc.) *must* be followed by calling `this.layerChanged()` to ensure the state reflects the change.
- `removeLayer` will fail if the layer count is 1 or less.
- `moveLayer` will fail if the target index `j` is out of bounds.
- When setting ground to 'custom', the layer must have its `albedoUri` or `normalUri` set later via `setLayerTexture` to be fully functional.
- The component relies on `MAX_TERRAIN_LAYERS` being correctly configured in `omega-game-engine`.

## Configuration
No configuration.
