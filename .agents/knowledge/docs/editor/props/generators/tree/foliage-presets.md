# FoliagePresets (`src/editor/props/generators/tree/foliage-presets.ts`)

This file defines a set of predefined configurations, or presets, for the foliage (leaves) drawn on a tree structure.

## Look here to
- Define a new foliage preset type (e.g., 'pine' or 'cherry').
- Modify the default parameters for an existing foliage style like 'oak' or 'maple'.
- Understand the base structure used for all foliage presets.

## Not here
- The definition of the base `Foliage` type or `DEFAULT_FOLIAGE` structure ([../../prop-types.md](/src/editor/props/generators/tree/foliage-presets.ts)).
- Logic for applying these presets to an actual tree instance.

## How it works
### Generating a Foliage Preset
1. The helper function `of` takes a preset `id` and optional `changes`.
2. It starts by extracting all properties from `DEFAULT_FOLIAGE` except `onClumps`.
3. It merges these base properties with the provided `changes` to create the final `foliage` object.
4. The `FOLIAGE_PRESETS` constant is constructed by calling `of` for each predefined preset ID with its specific parameter overrides.

## Changing it
### Adding a new foliage preset
1. Define a new string literal for the preset ID (e.g., 'cherry') in the `FoliagePreset` interface.
2. Add a new entry to the `FOLIAGE_PRESETS` array, calling `of('cherry', { ... })` with the desired foliage parameters.

## Contracts & pitfalls
- The `FoliagePreset` ID must strictly match one of the defined string literals ('simple', 'oak', 'maple', etc.).
- The `of` function explicitly ignores the `onClumps` property from `DEFAULT_FOLIAGE` when creating presets.
- Changes to the structure of `DEFAULT_FOLIAGE` in `../../prop-types` will require corresponding updates here if the preset definitions rely on those properties.

## Configuration
No configuration.
