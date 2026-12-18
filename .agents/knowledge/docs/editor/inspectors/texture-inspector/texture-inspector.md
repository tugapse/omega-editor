# TextureInspector (`src/editor/inspectors/texture-inspector/texture-inspector.ts`)

This component displays and allows modification of Texture properties for a selected object within the editor, extending the base ObjectInspector.

## Look here to
- How to change the preview URL logic for a texture asset.
- Where to add a new property that should be editable in the texture inspector.
- How to handle changes to texture filter or wrap modes via dropdowns.
- Which texture properties are explicitly denied editing in the inspector.

## Not here
- The definition of `Texture` or `TextureFilterMode`: defined in `omega-game-engine`.
- The implementation of resource loading: handled by `EditorResourceLoader` ([editor/assets/editor-resource-loader.service.md]).
- The base inspector logic: inherited from `ObjectInspector` ([../object-inspector/object-inspector.md]).

## How it works
### Initializing Texture Inspector
1. The `TextureInspector` constructor runs, calling `super()` to initialize the base inspector.
2. It maps `TextureFilterMode` and `TextureWrapMode` enums to internal object representations using `convertEnumToObject`.
3. It populates `denyProperties` with specific texture properties (`isLoading`, `isLoaded`, `image`, `textureUri`, `minFilter`, `magFilter`, `wrapS`, `wrapT`) that cannot be edited.

### Handling Default Property Changes
1. When `onDefaultChanged` is called, it checks if the event is not an `Event`.
2. If valid, it sets the new value onto `this.texture[targetProperty.key]`.
3. If the changed property key is found in the internal enum mappings (`this._enums`), it calls `this.texture.rebuild()`.

### Handling Texture Enum Changes
1. When `onTextureEnumChange` is called, it checks the `key` ("wrap" or "filter").
2. If `key` is "filter", it calls `this.texture.setMagFilter` and `this.texture.setMinFilter` using the parsed value from `menuItem.value`.
3. If `key` is "wrap", it calls `this.texture.setWrapS` and `this.texture.setWrapT` using the parsed value from `menuItem.value`.
4. It then calls `this.texture.setTextureParameters()` and `this.editorService.requestCanvasResize()`.

## Changing it
### Adding a new editable texture property
1. Add the new property to the `Texture` object structure (outside this file).
2. If the property is an enum, add it to the `this._enums` mapping in the constructor, referencing the appropriate enum type.
3. If the property is not an enum, ensure it is not added to `denyProperties` in the constructor.
4. Update the template (`./texture-inspector.html`) to expose the new property control.

## Contracts & pitfalls
- The `texture` getter relies on `this._selectedObject?.property` being a `Texture` instance; if it is not, `texture` will be `undefined`.
- Properties listed in `denyProperties` (e.g., `textureUri`) must not be modified via `onDefaultChanged` or `onTextureEnumChange` if they are intended to be read-only state.
- `onTextureEnumChange` assumes that the `DropdownItem.value` can be safely converted to a number using the unary plus operator (`+menuItem.value`).
- The `previewUrl` getter relies on `this.texture?.textureUri` being present for a valid URL to be returned.

## Configuration
No configuration.
