# Prop Types Definitions (`src/editor/props/prop-types.ts`)

This file defines all the pure data structures, types, and default recipes used to describe terrain instances (props) like trees, grass, stones, and rocks within the editor system.

## Look here to
- What are the specific parameters for a `RockRecipe` when generating stones/rocks?
- How is the structure of a tree defined using `TreeNode` types?
- What are the allowed values for `PropCategory` when defining a prop?
- Where are the default values for a standard tree (`DEFAULT_TREE_RECIPE`) located?
- How is the collision shape defined for a prop instance?

## Not here
- The actual rendering logic or WebGL implementation details.
- The process of baking a `.prop` file from a recipe.
- The logic for selecting a specific `GeneratorId` based on context.

## How it works
### Defining Prop Structure
1. A `PropDocument` is constructed, specifying a `category` (`PropCategory`), a `generator` (`GeneratorId`), and a specific `recipe` from `GeneratorRecipes[G]`.
2. The document includes a `seed`, `variants` count, `material` (`PropMaterial`), `collision` data, and `lod` (`PropLod`).
3. Specific recipes (`RockRecipe`, `GrassRecipe`, `TreeRecipe`, `ModelRecipe`) are populated with parameters defining the generation process.
4. Defaults like `DEFAULT_ROCK_RECIPE` or `DEFAULT_TREE_RECIPE` provide starting points for these recipes.

### Defining Tree Structure
1. A `TreeRecipe` is defined by an array of `TreeNode`s, which can be `TreeTrunkNode`, `TreeBranchNode`, or `TreeLeafNode`.
2. The `TreeTrunkNode` defines the base structure, including `radiusCurve` (a `TreeCurve`).
3. Subsequent nodes (`TreeBranchNode`, `TreeLeafNode`) define recursive growth patterns using parameters like `count`, `start`, and `end` relative to parent nodes.
4. The `Foliage` interface dictates how leaves are rendered, using `LeafForm` and `LeafLayout` types.

## Changing it
### Adjusting Rock Generation Parameters
1. Modify fields within `RockRecipe` (e.g., `lumps`, `faceted`) to change the shape characteristics of generated rocks.
2. If new rock behaviors are needed, extend `RockRecipe` and update `GeneratorRecipes`.
3. Ensure any consuming code respects the constraints on `detail` (1 to 3) and `lumps` (0 to 0.5).

### Modifying Tree Growth Logic
1. To change trunk shape, modify `DEFAULT_TRUNK` or define a new `TreeTrunkNode` instance.
2. To alter branching, modify `DEFAULT_BRANCH` or define a new `TreeBranchNode` instance, paying attention to `angle` and `spin`.
3. To change leaf appearance, modify `DEFAULT_FOLIAGE` or define a new `Foliage` instance, selecting from `LeafForm` and `LeafLayout`.

## Contracts & pitfalls
- The engine relies on `PropDocument` containing a valid `GeneratorId` key present in `GeneratorRecipes`.
- `TreeCurve` must be an array of `[number, number]` pairs where the first element (`x`) is strictly increasing from 0 to 1.
- `PropCollision` radii and sizes are defined in "prop units" and must be consistent with the engine's interpretation of instance width.
- `PropMaterial.size` must correspond to one of the values in `TEXTURE_SIZES` ([256, 512, 1024]).
- The `TreeRecipe` nodes must be ordered correctly (trunk first, then branches, then leaves).

## Configuration
No configuration.
