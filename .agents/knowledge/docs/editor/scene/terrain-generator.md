# Terrain Generator (`src/editor/scene/terrain-generator.ts`)

This file defines the data structures, presets, and core functions for generating and visualizing terrain relief based on noise settings and biome distribution.

## Look here to
- Define or modify the default parameters for terrain generation (`RELIEF_DEFAULT`).
- Implement a new preset for terrain generation by extending `RELIEF_PRESETS`.
- Understand how to convert saved terrain data into active `ReliefSettings` using `reliefFrom`.
- Change the visual output of the terrain preview by modifying `reliefPreview`.
- Adjust the available sliders and their ranges for the terrain inspector by editing `RELIEF_GROUPS`.

## Not here
- The definition of the underlying terrain engine's height field: this is handled by `omega-game-engine`.
- The internationalization strings used for labels and hints: these are sourced from `i18n/i18n.md`.
- The specific implementation of biome color mapping: this relies on the constant `BIOME_COLORS`.

## How it works
### Generating Relief Preview
1. Call `reliefField` using the provided `settings` (which may include `biomes`) and the `area` to generate the raw relief field data (`f`).
2. Sample the height from the field using `sampleField` to get `heights`, `min`, and `max`.
3. Determine if biomes are present and if `flat` rendering is requested.
4. If biomes are present, a tint function is created to color points based on biome weights (`w`) derived from `f.biomes`.
5. Iterate over every cell (`i`, `j`) in the target `size x size` grid.
6. Calculate the height `h` and normalized height `t`.
7. Calculate shading based on height differences (`dx`, `dz`) and the `flat` flag.
8. Determine the color: either using the biome tint function or interpolating between predefined color ramps based on `t`.
9. Store the final RGBA values in the output `rgba` buffer.

### Generating Biome Bar
1. Iterate from `i = 0` to `width - 1`.
2. For each index, calculate the biome weights (`w`) across the width using `biomeWeightsFromBase`.
3. Calculate the weighted average color (`c`) across all biomes using the provided `biomes` options.
4. Set the RGBA value in the output buffer for that index.

## Changing it
### Adjusting Terrain Slider Ranges
1. Modify the `min`, `max`, or `step` values within the `fields` arrays inside `RELIEF_GROUPS`.
2. If a new setting is needed, add a new entry to `ReliefSettings` and update `RELIEF_GROUPS` accordingly, ensuring the `key` matches.
3. Update the corresponding translation keys in `i18n/i18n.ts` if new labels/hints are required.

### Adding a New Terrain Preset
1. Define a new object conforming to `ReliefPreset` structure.
2. Populate its `settings` object with desired values, ensuring `seed` is omitted.
3. Append this new preset to the `RELIEF_PRESETS` array.
4. If the preset relies on new feature controls, update `RELIEF_GROUPS` to expose those settings.

## Contracts & pitfalls
- The `reliefPreview` function assumes that if `biomes` are provided, the `f.biomes` function will correctly populate the weight array `w` for the given coordinates.
- The `matchingReliefPreset` relies on floating-point comparison (`Math.abs(p.settings[k] - settings[k]) < 1e-6`) to match presets; slight calculation differences may prevent a match.
- `reliefFrom` assumes that any value present in `saved` that is a finite number should overwrite the default, otherwise the default is used.
- The biome color interpolation in `reliefPreview` uses fixed color ramps; changing these requires modifying the hardcoded `mix` calls.

## Configuration
No configuration.
