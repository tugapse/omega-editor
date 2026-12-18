# TerrainLayersTab (`src/editor/terrain/inspector/components/layers-tab/terrain-layers-tab.ts`)

This component manages the visual representation and interactive controls for the terrain layer stack, including layer properties, material blending, and texture assignments.

## Look here to
- How to change the maximum number of terrain layers allowed (`MAX_TERRAIN_LAYERS`).
- Where to implement logic for adding or removing terrain layers from the stack.
- How to modify individual numeric properties (like tiling or roughness) on a specific terrain layer.
- How to switch a layer from a predefined ground kind to a custom texture mode.
- Where to adjust global material settings like `heightBlend` or `macroVariation`.
- How to trigger a terrain recompile based on material changes (e.g., toggling triplanar mapping).

## Not here
- The definition of available ground types: found in `omega-game-engine` types referenced via `TerrainLabels`.
- The structure of texture choices: defined in `@editor/assets/texture-refs`.
- The state management for the terrain inspector: handled by `TerrainInspectorStateService` ([../../terrain-inspector.state.md](/src/editor/terrain-inspector/terrain-inspector.state.md)).

## How it works
### Initializing the Component
1. The component initializes by accessing the current terrain layers and material configuration via `this.state` (the `TerrainInspectorStateService`).
2. It sets up internal tracking for layers explicitly set to custom textures using `customLayers` (a `WeakSet`).

### Modifying a Layer Property
1. A user interacts with an input field, triggering a setter method like `setLayerNumber` or `setLayerTint`.
2. The method updates the specific property (`l[key] = ...` or `l.tint = ...`) on the passed `TerrainLayer` object `l`.
3. `this.layerChanged()` is called to notify the state service that the material properties have changed.

### Adding a New Layer
1. `addLayer()` checks if `this.layers.length` is less than `MAX_TERRAIN_LAYERS`.
2. If space exists, a new `TerrainLayers.make` object is created (defaulting to 'sand' ground) and pushed to `this.layers`.
3. `this.openLayer` is updated to point to the newly added layer index.
4. `this.layerChanged(true)` is called.

### Removing a Layer
1. `removeLayer(i)` checks if `this.layers.length` is greater than 1.
2. If safe, the layer at index `i` is removed using `splice`.
3. `this.state.layer` is adjusted to prevent it from pointing outside the new bounds.
4. `this.openLayer` is reset to -1, and `this.layerChanged(true)` is called.

### Moving a Layer
1. `moveLayer(i, by)` calculates the target index `j`.
2. It checks if `j` is within valid bounds.
3. If valid, the layers at `i` and `j` are swapped in the array.
4. `this.openLayer` is set to `j`, and `this.layerChanged(true)` is called.

## Changing it
### Changing Layer Limits
1. Modify the value of `MAX_TERRAIN_LAYERS` constant.
2. If the change affects existing layers, ensure `addLayer()` respects the new limit immediately.

### Implementing a New Layer Property
1. Add the new property key to the union type in `setLayerNumber` (e.g., `'newProp'`).
2. Update the corresponding HTML template bindings to use the new property.
3. Ensure the setter logic correctly parses the input value into the required type (e.g., `Number(...)`).

### Changing Ground Transition Logic
1. Modify `setGround(l, e)` to change how `customLayers` is managed or how `albedoUri`/`normalUri` are cleared when switching away from 'custom'.
2. If the transition logic changes, verify that `this.layerChanged(true)` is called appropriately to signal texture changes.

## Contracts & pitfalls
- `TerrainLayer` objects passed to setters must be mutable objects managed by `TerrainInspectorStateService`.
- When calling `setGround`, if the value is 'custom', the layer *must* be added to `this.customLayers` to maintain state integrity.
- When switching *from* custom mode to a ground kind in `setGround`, `albedoUri` and `normalUri` must be explicitly deleted from the layer object.
- `moveLayer` and `removeLayer` rely on the assumption that `this.layers` reflects the authoritative state managed by the service, though they modify the local view array.
- `setLayerNumber` and `setRange` rely on the input element value being parsable as a `Number`.

## Configuration
No configuration.
