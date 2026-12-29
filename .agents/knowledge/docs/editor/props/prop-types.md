# Prop Types (`src/editor/props/prop-types.ts`)

This file defines the pure TypeScript types and default values for all configurable assets (props) used in the terrain editor, covering rock, grass, tree, and general material properties.

## Look here to
- What are the specific parameters for generating a rock using `RockRecipe`?
- How should I modify the default structure of a tree using `TreeRecipe`?
- Where are the allowed values for `PropCategory` ('tree', 'grass', 'stone', 'rock')?
- What are the default settings for a standard grass tuft (`DEFAULT_GRASS_RECIPE`)?
- How is the collision defined for a prop instance (`PropCollision`)?
- What are the predefined texture sizes available for baking (`TEXTURE_SIZES`)?

## Not here
- The actual implementation logic for baking a `.prop.bin` file is not in this file.
- The editor-only JSON recipe format (`.prop`) is described conceptually but not implemented here.
- The game engine's reading of these types is outside the scope of this definition file.

## How it works
### Defining Prop Structure
1. The system defines `PropCategory` and `PropWind` to categorize and influence prop rendering.
2. `PropCollision` and `PropFootprint` define the physical bounds and collision behavior of a placed prop.
3. `PropMaterial` uses `PartTextures` to define how image assets are applied to different parts of a prop.
4. Generator-specific recipes (`RockRecipe`, `GrassRecipe`, `ModelRecipe`, `TreeRecipe`) define the procedural parameters for each type.
5. `TreeNode` aggregates `TreeTrunkNode`, `TreeBranchNode`, and `TreeLeafNode` to form the structure of a tree.
6. `PropDocument` ties everything together, combining a `GeneratorId` recipe with material, collision, and LOD settings.

### Defining Default Recipes
1. Default recipes (`DEFAULT_ROCK_RECIPE`, `DEFAULT_GRASS_RECIPE`, etc.) are instantiated to provide baseline values for generators.
2. These defaults are used when creating a `PropDocument` if no specific recipe is provided.

## Changing it
### Adjusting Rock Generation Parameters
1. Modify the values within `DEFAULT_ROCK_RECIPE` to change the look of generated stones and rocks.
2. If a new rock generation style is needed, define a new `RockRecipe` object and update the `GeneratorRecipes` structure if necessary.

### Modifying Tree Growth Logic
1. Change the structure of a tree by modifying the `nodes` array within `DEFAULT_TREE_RECIPE`, replacing or augmenting `DEFAULT_TRUNK`, `DEFAULT_BRANCH`, etc.
2. To alter leaf appearance, adjust the `foliage` object in `DEFAULT_TREE_RECIPE` or define a new `Foliage` instance.

### Changing Prop Collision Behavior
1. Update the `PropCollisionKind` enum values if new collision types are required.
2. Modify the `minSize` parameter within `PropCollision` in `PropDocument` to change collision sensitivity based on prop size.

## Contracts & pitfalls
- `PropDocument` requires a valid `GeneratorId` key to access the correct recipe from `GeneratorRecipes`.
- `TreeCurve` must maintain the property that the first element's x-coordinate is 0 and the last element's x-coordinate is 1 for interpolation to work correctly.
- `PropMaterial.size` must correspond to one of the values defined in `TEXTURE_SIZES` for baking consistency.
- The `PropDocument` structure assumes that the recipe provided (`GeneratorRecipes[G]`) contains all necessary parameters for the chosen generator `G`.

## Configuration
No configuration.
