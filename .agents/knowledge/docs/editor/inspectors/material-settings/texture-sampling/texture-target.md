# TextureTarget (`editor/inspectors/material-settings/texture-sampling/texture-target.ts`)

This class manages and applies texture sampling parameters (minFilter, wrapS, wrapT) to a specific `Texture` object using the `SettingsTarget` pattern.

## Look here to
- How to change the texture filtering behavior when minFilter is set
- Where to modify the texture wrapping modes (wrapS/wrapT)
- How to ensure `magFilter` is correctly set when `minFilter` is changed
- What determines if a texture is considered "pixelated" for filtering purposes

## Not here
- The definition of `Texture` or `TextureFilterMode`: provided by `omega-game-engine`.
- The base implementation of settings targeting: provided by `../../settings/settings-target`.

## How it works
### Setting Texture Parameters
1. The `set` method receives an address (`at`) and a `value`.
2. If `at` is `'minFilter'`, the texture's `minFilter` is set to the numeric value of `value`.
3. If `minFilter` was changed, `TextureTarget.isPixelated` is called on the new `minFilter` to determine if `texture.magFilter` should be set to `TextureFilterMode.NEAREST` or `TextureFilterMode.LINEAR`.
4. If `at` is `'wrapS'`, both `texture.wrapS` and `texture.wrapT` are set to the numeric value of `value`.
5. Finally, `texture.setTextureParameters()` is called to apply the changes to the underlying texture.

## Changing it
### Modifying Pixelation Logic
1. Update the `TextureTarget.isPixelated` static method in `editor/inspectors/material-settings/texture-sampling/texture-target.ts` to include or exclude specific `TextureFilterMode` values.
2. If the change affects how `magFilter` is derived, ensure the logic inside the `if (at === 'minFilter')` block in `set` remains consistent with the new definition.

## Contracts & pitfalls
- When `minFilter` is set, `magFilter` is automatically derived based on the result of `TextureTarget.isPixelated(texture.minFilter)`.
- Setting `'wrapS'` automatically sets `texture.wrapT` to the same value.
- The `set` method expects `value` for `'minFilter'` and `'wrapS'` to be convertible to a `number`.

## Configuration
No configuration.
