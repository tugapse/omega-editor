# Terrain Inspector Utilities (`src/editor/inspectors/terrain-inspector/terrain-inspector.utils.ts`)

This file provides utility functions for handling terrain data, including generating UI representations for ground types, color conversions, and file downloading within the terrain inspector context.

## Look here to
- How do I get the list of available ground types with their localized labels?
- What is the function to generate a data URL swatch for a specific `GroundKind`?
- Where is the logic for converting between hex strings and normalized RGB arrays?
- How can I trigger a browser download for a given Blob object?

## Not here
- The definition of `GroundKind` or `PlantChannel`: these are imported from `omega-game-engine`.
- The localization setup: handled by `scoped` from `../../../i18n/i18n`.

## How it works
### Generating Ground Options
1. `groundOptions()` iterates over all `GROUND_KINDS` provided by `omega-game-engine`.
2. For each kind, it looks up the localized name in `GROUND_NAMES` (which uses `tr` from `scoped('editor.inspectors.terrain_inspector')`) and returns an array of `{ id: GroundKind, label: string }`.

### Rendering Ground Swatch
1. `renderGroundSwatch(kind: GroundKind)` calls `cachedGroundTexture(kind, 64)` from `omega-game-engine` to retrieve the ground texture data.
2. It creates a 64x64 canvas element.
3. It copies the albedo data from the texture into the canvas's image data, ensuring the alpha channel is set to 255 (opaque).
4. It returns the resulting image as a data URL string.

### Downloading Blob
1. `downloadBlob(blob: Blob, name: string)` creates an anchor element (`<a>`).
2. It sets the `href` to the object URL of the input `blob` and sets the `download` attribute to the provided `name`.
3. It programmatically clicks the anchor element to trigger the download.
4. It schedules the revocation of the object URL after 1000ms.

## Changing it
### Modifying Ground Type Labels
1. Update the translation keys within the `GROUND_NAMES` object if the localization strings need changing.
2. Ensure the `tr` function correctly resolves the new strings via the scoped instance.

### Changing Swatch Generation Size
1. Modify the hardcoded size (64) used in `renderGroundSwatch` when calling `cachedGroundTexture` and when setting the canvas dimensions.

## Contracts & pitfalls
- The `renderGroundSwatch` function relies on `cachedGroundTexture` returning a texture object that has an accessible `albedo` property containing RGBA data.
- `fromHex` assumes the input hex string `h` is exactly 6 characters long (e.g., "RRGGBB").
- `downloadBlob` relies on the browser environment supporting `URL.createObjectURL` and `<a>` element manipulation.

## Configuration
No configuration.
