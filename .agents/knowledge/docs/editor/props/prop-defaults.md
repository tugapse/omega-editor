# PropDefaults (`src/editor/props/prop-defaults.ts`)

This file provides static methods to generate default property configurations (`PropDocument`, `PropWind`) based on a given `PropCategory`.

## Look here to
- determine the default generator ID for a specific `PropCategory`
- find the default `GeneratorRecipes` for a given generator and category
- create a complete default `PropDocument` for any category
- set the default wind type for a category
- understand the default values used when creating a new prop instance

## Not here
- The definitions of `PropCategory`, `GeneratorId`, or `PropDocument` themselves (see `./prop-types`).
- The specific recipe contents like `DEFAULT_ROCK_RECIPE` (see `./prop-types`).

## How it works
### Creating a default PropDocument
1. Call `PropDefaults.create(category)` with the desired `PropCategory`.
2. `PropDefaults.generator(category)` determines the default `generator` ID based on the category ('grass' -> 'grass', 'tree' -> 'tree', otherwise 'rock').
3. `PropDefaults.recipe(generator, category)` retrieves the specific default recipe, which varies based on the generator and category (e.g., using `DEFAULT_GRASS_RECIPE` or cloning `DEFAULT_TREE_RECIPE`).
4. The method constructs and returns a `PropDocument` containing the category, generator, recipe, and calculated defaults for seed, variants, material, collision, LOD, and shadows.

### Determining default wind
1. Call `PropDefaults.wind(category)` with the desired `PropCategory`.
2. The method returns a `PropWind` object, setting the wind to 'grass' if the category is 'grass', 'tree' if it is 'tree', or 'none' otherwise.

## Changing it
### Adjusting the default generator mapping
1. Modify the conditional logic inside `PropDefaults.generator(category)` to map a different `PropCategory` to a different `GeneratorId`.

### Modifying the default recipe for a specific generator/category
1. Update the logic within `PropDefaults.recipe(generator, category)` to change the returned recipe object when specific combinations of `generator` and `category` are met.
2. If the change requires a new base recipe, ensure the corresponding constant is defined in `./prop-types`.

### Altering the structure of a new PropDocument
1. Modify the object returned by `PropDefaults.create(category)` to change default values for fields like `variants`, `collision`, or `lod` based on the input `category`.

## Contracts & pitfalls
- The logic in `PropDefaults.generator` strictly dictates which generator is used; changing this affects all subsequent recipe lookups.
- The `PropDefaults.recipe` method relies on `structuredClone` for `DEFAULT_TREE_RECIPE`, ensuring deep copies are made for tree recipes.
- The `PropDefaults.create` method hardcodes `seed: 1` and specific default variant counts (4 for grass, 2 for tree, 3 otherwise).
- Collision kind defaults to 'sphere' for 'stone' and 'trunk' for 'tree', which must be consistent with how other systems interpret these types.

## Configuration
No configuration.
