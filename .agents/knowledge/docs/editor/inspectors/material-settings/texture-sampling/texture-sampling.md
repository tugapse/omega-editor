# TextureSampling (`src/editor/inspectors/material-settings/texture-sampling/texture-sampling.ts`)

This component is responsible for providing UI controls within the editor inspector to configure how a texture is filtered and wrapped for sampling.

## Look here to
- How do I configure the texture filtering mode (minFilter) in the inspector?
- Where is the logic that determines if a texture requires sampling settings?
- How can I modify the available texture wrap modes (wrapS) shown in the inspector?
- What is the `TextureTarget` object used for when setting the texture input?

## Not here
- The definition of `Texture` or `TextureFilterMode`: found in `omega-game-engine`.
- The list of available texture URIs: defined in `editor/assets/texture-refs.md`.
- The internationalization setup: managed by `i18n/i18n.md`.

## How it works
### Component Initialization and Input Handling
1. The `TextureSampling` component initializes with predefined `SECTIONS` defining the UI fields for filtering and wrapping.
2. When the `@Input({ required: true }) texture` property is set, the component checks if the provided `texture` is null or if its `textureUri` is one of the `PLAIN` URIs (white, black, normal, or `MISSING_TEXTURE_URI`).
3. If the texture is not plain, a `TextureTarget` instance is created using the texture and assigned to `this.target`. Otherwise, `this.target` is set to `null`.

### Toggling Visibility
1. The `toggle()` method updates the `isOpen` signal to flip the component's visibility state.

## Changing it
### Modifying available texture filter options
1. Update the `TextureFilterMode` constants within the `choice` definition in `SECTIONS`.
2. Ensure the corresponding display strings in the `choice` array match the desired behavior.

### Changing which textures require sampling controls
1. Modify the `PLAIN` constant array to include or exclude specific `BuiltinTextures` or `MISSING_TEXTURE_URI` values.
2. This directly controls when `this.target` is initialized in the `texture` setter.

## Contracts & pitfalls
- The `texture` input must be provided (`required: true`).
- If the input `texture` has a `textureUri` that matches any entry in `PLAIN`, `this.target` will be `null`, and sampling controls will not be active.
- The component relies on `TextureTarget` correctly encapsulating the necessary texture data when `this.target` is non-null.

## Configuration
No configuration.
