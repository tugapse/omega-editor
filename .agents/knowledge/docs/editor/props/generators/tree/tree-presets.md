# Tree Presets (`src/editor/props/generators/tree/tree-presets.ts`)

This file defines predefined sets of parameters (`TreePreset`) used as starting configurations for generating tree structures.

## Look here to
- change the specific parameters for the 'conifer' tree preset
- modify the 'birch' tree preset's node configurations
- add a new predefined tree style to the available presets
- see what the default tree recipe looks like for comparison

## Not here
- the definition of `TreeRecipe` or `TreePreset` structure (see `../../prop-types`)
- the implementation logic for how a tree is actually generated from a recipe

## How it works
### Defining Tree Presets
1. The module imports default recipe components (`DEFAULT_TREE_RECIPE`, `DEFAULT_TRUNK`, etc.) from `../../prop-types`.
2. It defines the `TreePreset` interface, which pairs an ID ('broadleaf', 'conifer', 'birch') with a `TreeRecipe`.
3. The constant `TREE_PRESETS` is initialized as an array containing three concrete presets:
    - 'broadleaf' uses `DEFAULT_TREE_RECIPE`.
    - 'conifer' uses a custom recipe overriding several default node parameters (e.g., `radius` for `DEFAULT_TRUNK`, specific counts/angles for `DEFAULT_BRANCH`).
    - 'birch' uses a custom recipe overriding several default node parameters (e.g., `radius` for `DEFAULT_TRUNK`, specific `lengthCurve` for `DEFAULT_BRANCH`).

## Changing it
### Modifying the 'conifer' preset
1. Locate the 'conifer' object within `TREE_PRESETS`.
2. Adjust the specific node configurations (e.g., changing `radius: 0.028` on `DEFAULT_TRUNK`).
3. If changing the overall look, modify `leafShape`, `barkColor`, or `leafColor` within that preset object.

### Adding a new tree preset
1. Define a new object conforming to `TreePreset` structure.
2. Assign it a unique ID that is not 'broadleaf', 'conifer', or 'birch'.
3. Insert the new object into the `TREE_PRESETS` array.

## Contracts & pitfalls
- The `id` field in `TreePreset` must strictly be one of 'broadleaf', 'conifer', or 'birch' unless the interface is updated.
- Custom recipes rely on the structure of the default components imported from `../../prop-types`. Altering those defaults without updating the presets will break the presets.
- The presets are immutable (`readonly TreePreset[]`).

## Configuration
No configuration.
