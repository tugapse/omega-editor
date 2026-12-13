# TextureInspector (`editor/inspectors/texture-inspector/texture-inspector.ts`)

This component provides a specialized UI inspector for editing properties of a `Texture` object within the editor environment.

## Look here to
- How to change the default property handling when a texture property is modified via `onDefaultChanged`?
- Where is the `previewUrl` for a texture generated from its `textureUri`?
- How to map `TextureFilterMode` and `TextureWrapMode` to dropdown options in the inspector?
- What properties of the texture are explicitly denied modification in the inspector?

## Not here
- The definition of `Texture` or its related enums (`TextureFilterMode`, `TextureWrapMode`): defined in `omega-game-engine`.
- The implementation of resource loading for generating previews: handled by `EditorResourceLoader` ([editor/services/editor-resource-loader.service.md]).
- The structure of the base inspector: inherited from `ObjectInspector` ([../object-inspector/object-inspector.md]).

## How it works
### Texture property access
1. The component accesses the selected object's property as a `Texture` via the `texture` getter.
2. The `previewUrl` getter uses `EditorResourceLoader` to generate a displayable URL from the texture's `textureUri`.

### Default property change handling
1. `onDefaultChanged` receives a target property and a value (`$event`).
2. If `$event` is not an `Event`, the texture's property is updated using `this.texture[targetProperty.key] = $event`.
3. If the updated property key is in the internal enum map (`this._enums`), `this.texture.rebuild()` is called.

### Texture enum change handling
1. `onTextureEnumChange` is called when a wrap or filter menu item is selected.
2. Based on the `key` ("wrap" or "filter"), the corresponding texture parameter (`setMagFilter`/`setMinFilter` or `setWrapS`/`setWrapT`) is updated using the parsed value from `menuItem.value`.
3. `this.texture.setTextureParameters()` is called, followed by `this.editorService.requestCanvasResize()`.

## Changing it
### Modifying texture parameter updates
1. Update the logic within `onTextureEnumChange` to call different texture setter methods if new modes are introduced.
2. If new modes are added, update the enum conversion logic in the constructor to map them correctly.

### Changing which properties are editable
1. Modify the `this.denyProperties` array in the constructor to include or exclude specific texture properties.

## Contracts & pitfalls
- The `texture` getter assumes `this._selectedObject` exists and that its property is of type `Texture`.
- The `onDefaultChanged` logic relies on `this.texture.rebuild()` being the correct action when an enum-related property changes.
- The `onTextureEnumChange` relies on `menuItem.value` being parsable as a number for setting texture parameters.
- Properties listed in `denyProperties` are explicitly ignored by the inspector's standard change handlers.

## Configuration
No configuration.
