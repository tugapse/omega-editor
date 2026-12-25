# MaterialInspector (`src/editor/inspectors/material-inspector/material-inspector.ts`)

This component is responsible for rendering the inspector UI to edit properties of a `ColorMaterial`, handling both standard properties and specialized texture slot assignments.

## Look here to
- How to update the material properties when a standard field changes?
- Where to find the logic for loading properties from a `ColorMaterial` instance?
- How to assign a texture to a specific slot on the material?
- What determines if a material is considered "fileable" for saving?
- How to handle the difference between `ColorMaterial` and `GraphMaterial` in the inspector?

## Not here
- The definition of texture choices: handled by [editor/assets/texture-refs.md](/editor/assets/texture-refs.md).
- The general UI structure for toggling inspector panels: handled by [editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md](/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md).
- The UI element for selecting material assets: handled by [editor/materials/asset-bar/material-asset-bar.ts](/editor/materials/asset-bar/material-asset-bar.md).
- The core logic for property viewing/editing outside of materials: handled by [editor/inspectors/object-inspector/object-inspector.md](/editor/inspectors/object-inspector/object-inspector.md).

## How it works
### Initializing the Inspector
1. The component receives a `ColorMaterial` instance via the `material` input setter.
2. The setter updates internal state (`_material`) and calls `loadProperties()`.
3. `loadProperties()` filters object keys to create property view models, excluding `assetUri` and specific `GRAPH_HIDDEN` keys if the material is a `GraphMaterial`.
4. It determines `textureKeys` by checking keys saved in the material's JSON object and properties flagged as type 'texture'.
5. The layout is constructed using `InspectorLayouts.of(object, this._properties)`.

### Changing Standard Properties
1. A change occurs via `onDefaultChanged`, receiving an `InspectorRow` and a new `value`.
2. If the value is not an `Event` and the row is not read-only, the material property is updated: `this._material[row.item.key] = InspectorLayouts.clamp(row, value);`.

### Assigning a Texture
1. `onTextureSelected` is called with a `key` and a `TextureChoice`.
2. It calls `MaterialTextures.set(this.editorService.gl, this._material, key, choice)` to assign/update the texture resource.
3. Upon success, `loadProperties()` is called to refresh the UI state, followed by `updateScene()`.

## Changing it
### Modifying how GraphMaterial properties are hidden
1. Update the `MaterialInspector.GRAPH_HIDDEN` static array in `material-inspector.ts` to include new keys that should be hidden from the inspector.
2. Ensure any UI components relying on this list are aware of the change if they are external.

### Changing the logic for determining texture keys
1. Modify the logic within `loadProperties()` to alter how `texKeys` are derived from saved JSON or property types.
2. If the change affects how properties are filtered, review `isPropertyValid` logic (which is inherited from `ObjectInspector`).

## Contracts & pitfalls
- The `material` setter relies on `ColorMaterial` being passed; if a different material type is passed, the inspector's behavior might be incomplete.
- `loadProperties` relies on `(object as ColorMaterial).toJsonObject?.()` existing and returning a structure that contains keys matching expected texture patterns (`/Tex$/`).
- `onTextureSelected` requires `this.editorService.gl` to be available and functional for texture resource management.
- The `GRAPH_HIDDEN` list dictates which keys are suppressed when inspecting a `GraphMaterial`.

## Configuration
No configuration.
