# MaterialInspector (`src/editor/inspectors/material-inspector/material-inspector.ts`)

This component manages the properties and texture assignments for a `ColorMaterial` instance within the editor interface.

## Look here to
- How to update the material properties when a standard field changes?
- Where is the logic for determining which texture slots are available on a material?
- How to handle the selection of a new texture for a specific material slot?
- What is the mechanism for tracking and releasing held texture resources?
- How does the inspector initialize its properties when a material is assigned?

## Not here
- The definition of `ColorMaterial` or `ITargetProperty`: these are imported types.
- The rendering logic for the inspector UI: handled by `material-inspector.html`.
- The core texture resource loading mechanism: handled by `Resources.for(this.editorService.gl).textures.acquire(uri)`.

## How it works
### Initializing Material Properties
1. The `material` input setter is called when a `ColorMaterial` is provided.
2. `this._selectedObject` is set to track the material as a 'material' type property.
3. `this._material` stores the provided `ColorMaterial`.
4. `loadProperties()` is called to populate `this._properties` and `this.textureKeys`.

### Loading Properties
1. `loadProperties()` checks if `this._selectedObject?.property` exists; if not, it exits.
2. It iterates over `Object.keys(object)` of the material, filtering for valid keys using `this.isPropertyValid(key)`.
3. Valid keys are mapped to `super.createPropertyViewModel` and filtered to ensure they have a key.
4. It reads saved keys from `(object as ColorMaterial).toJsonObject?.()`.
5. `texKeys` is constructed by combining keys ending in "Tex" from saved data and keys identified as 'texture' type from the properties.
6. `this.textureKeys` is set to the combined list, and `this._properties` is set to properties that are not of type 'texture'.

### Assigning a Texture
1. `onTextureSelected` is called with a `key` and a `TextureChoice`.
2. The URI is determined from `choice?.uri` or defaults to `MISSING_TEXTURE_URI`.
3. `Resources.for(this.editorService.gl).textures.acquire(uri)` is called to get a texture handle.
4. A `WeakMap` (`MaterialInspector.held`) is used to retrieve or create a map of held resources for the current material.
5. The previously held texture for that slot (`slots.get(key)`) is released.
6. The new handle is stored in the map, and the material property is updated: `(this._material as any)[key] = handle.value`.
7. `loadProperties()` and `updateScene()` are called to reflect the change.

### Updating Material Value
1. `onDefaultChanged` receives an `ITargetProperty` and a value.
2. If the value is not an `Event`, the material property is updated directly: `this._material[item.key] = value`.

## Changing it
### Changing how texture slots are determined
1. Modify the filtering logic within `loadProperties()` to change how `texKeys` are derived from saved data or property types.
2. Ensure that any changes to the regex `/Tex$/` are documented in the component's description.

### Modifying texture assignment behavior
1. Adjust the logic inside `onTextureSelected` to change how the previous texture is released (e.g., skip release, or use a different resource manager).
2. If changing resource acquisition, ensure the `try...catch` block handles the new error types appropriately.

## Contracts & pitfalls
- The `WeakMap` (`MaterialInspector.held`) relies on the `ColorMaterial` instance being stable for its keying.
- `onTextureSelected` assumes that `this.editorService.gl` is available when acquiring resources.
- `loadProperties` relies on `(object as ColorMaterial).toJsonObject?.()` returning a valid object structure for saved keys.
- `onTextureSelected` uses `(this._material as any)[key] = handle.value;` which bypasses strict typing; this must be maintained if the material structure is dynamic.

## Configuration
No configuration.
