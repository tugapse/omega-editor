# MaterialSettings (`src/editor/inspectors/material-settings/material-settings.ts`)

This component manages and displays the configurable settings (color, textures, surface properties) for a specific engine material instance within the editor interface.

## Look here to
- How to correctly bind a `ColorMaterial` instance to the `material` input property.
- Where to find the logic that determines which textures are relevant based on whether the material is `LitMaterial` or `UnlitMaterial`.
- How to trigger a scene update after modifying a material texture via `setTexture`.
- What the `shows(shader: Shader)` static method checks to determine if a material setting inspector should be visible for a given shader.

## Not here
- The definition of specific material properties like `COLOR_SECTIONS` or `MATERIAL_TEXTURES` (see `./material-fields.ts`).
- The definition of `ColorMaterial`, `LitMaterial`, or `UnlitMaterial` (see `omega-game-engine`).
- The implementation details of texture loading or engine GL context interaction (see `MaterialTextures` or `EditorService`).

## How it works
### Initializing Material Settings
1. The component receives a `ColorMaterial` instance via the `@Input() material`.
2. Upon receiving the material, `this.target` is initialized using the material as a callback source.
3. `this.textures` is populated by filtering `MATERIAL_TEXTURES` to include only fields relevant to the material type (`LitMaterial` or `UnlitMaterial`).

### Setting a Material Texture
1. A call to `setTexture(field, choice)` is made.
2. The method attempts to load the texture using `MaterialTextures.set` against the editor's GL context (`this.editor.gl`) and the bound material (`this._material`).
3. If successful, `this.editor.onSceneUpdated.emit` is called on the editor instance.
4. If an error occurs during texture loading, the error is logged to the console, and no further action is taken.

## Changing it
### Modifying Texture Filtering Logic
1. Update the filtering condition inside the `material` setter: `this.textures = MATERIAL_TEXTURES.filter((t) => t.key === 'mainTex' ? material instanceof UnlitMaterial : material instanceof LitMaterial);`.
2. If the logic needs to check for other material types, update the conditional check here and potentially update the logic in `omega-game-engine` if the material type is new.

### Changing Texture Update Behavior
1. Modify the `setTexture` method to change what happens after a successful texture load.
2. If the scene update mechanism needs to change, modify the call to `this.editor.onSceneUpdated.emit(this.editor.scene)`.

## Contracts & pitfalls
- The `material` input *must* be provided (`required: true`).
- The component relies on `MaterialTextures.of` and `MaterialTextures.set` correctly mapping `field.key` to the material properties.
- The `setTexture` method assumes that `this.editor.gl` is available and functional when called.
- The `shows` static method strictly relies on the constructor types (`LitShader`/`UnlitShader`) matching the material constructors (`LitMaterial`/`UnlitMaterial`).

## Configuration
No configuration.
