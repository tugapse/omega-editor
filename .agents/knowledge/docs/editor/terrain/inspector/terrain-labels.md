# TerrainLabels (`src/editor/terrain/inspector/terrain-labels.ts`)

This file provides localized strings, enumerations, and utility methods for displaying terrain-related information within the Terrain Inspector UI.

## Look here to
- find the localized name for a specific ground material kind
- determine the available tabs in the Terrain Inspector panel
- generate the UI options list for selecting ground types
- create a visual swatch (data URL) for a given ground texture
- get the localized name for a specific plant channel

## Not here
- The definition of `GroundKind`, `PlantChannel`, or `TerrainMaterial` (see `omega-game-engine`)
- The implementation of internationalization/translation functions (see [i18n/i18n.md](/i18n/i18n.md))

## How it works
### Generating ground options
1. `GROUND_KINDS` is iterated over using `GROUND_KINDS.map()`.
2. For each kind `k`, an object `{ id: k, label: GROUND_NAMES[k] }` is created, using `GROUND_NAMES` to fetch the localized label via `tr()`.
3. The resulting array of options is returned by `TerrainLabels.groundOptions()`.

### Retrieving plant channel name
1. The input `channel` (`PlantChannel`) is used as a key to look up a value in a hardcoded object mapping.
2. The corresponding localized string is retrieved from the translation scope `tr()` using keys like `'plant.trees'` or `'ground.grass'`.

### Rendering ground swatch
1. `TerrainMaterial.groundTexture(kind, 64)` is called to retrieve the texture data `t` for the specified `kind`.
2. A new HTML canvas element `c` is created and sized to 64x64.
3. The `ImageData` is constructed from the texture's albedo data, with a specific modification applied to the alpha channel (`k % 4 === 3 ? 255 : v`).
4. This `ImageData` is drawn onto the canvas context.
5. The canvas is converted to a data URL string using `c.toDataURL()` and returned.

## Changing it
### Adding a new ground material type
1. Add the new ground kind to `GROUND_KINDS` (if applicable, though this file only references it).
2. Add a new getter to `GROUND_NAMES` for the new kind, ensuring it calls `tr()` with the correct localization key.
3. Update the localization keys in the translation scope `tr` if necessary.

### Adding a new plant channel display name
1. Define the new channel in `PlantChannel` (if this file is the source of truth for that definition).
2. Update the lookup object inside `TerrainLabels.plantChannel()` to map the new channel to its required translation key.

## Contracts & pitfalls
- `GROUND_NAMES` relies on `tr()` from the scoped translation object, meaning the UI display depends entirely on the localization files referenced by `tr`.
- `TerrainLabels.groundSwatch()` assumes the texture data returned by `TerrainMaterial.groundTexture` has an `albedo` property containing data suitable for `ImageData` construction.
- The canvas rendering logic in `groundSwatch` explicitly forces the alpha channel to 255 for the last byte of every 4-byte pixel block during swatch generation.

## Configuration
No configuration.
