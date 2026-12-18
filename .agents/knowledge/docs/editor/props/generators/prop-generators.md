# PropGenerators (`editor/props/generators/prop-generators.ts`)

This file serves as a centralized registry for all available prop generators, providing static methods to retrieve specific generators by ID or list generators belonging to a given category.

## Look here to
- How do I get the specific generator instance for a known `GeneratorId`?
- Which generators are available for a specific `PropCategory`?
- Where is the central collection of all prop generators defined?
- How can I access the `RockGenerator`, `TreeGenerator`, `GrassGenerator`, or `ModelGenerator` instances?

## Not here
- The definition or implementation details of individual generators (e.g., `RockGenerator` logic) are in their respective files.
- The definition of `GeneratorId` or `PropCategory` types is in `../prop-types`.

## How it works
### Retrieving a specific generator
1. Call `PropGenerators.get(id)` passing a `GeneratorId`.
2. The method looks up the provided `id` in the static `PropGenerators.all` map.
3. The corresponding `PropGenerator` instance is returned.

### Listing generators by category
1. Call `PropGenerators.for(category)` passing a `PropCategory`.
2. The method iterates over all keys in `PropGenerators.all`.
3. It filters these keys, keeping only those whose associated generator's `categories` array includes the input `category`.
4. An array of matching `GeneratorId`s is returned.

## Changing it
### Adding a new prop generator type
1. Create the new generator class (e.g., `NewGenerator`) implementing `PropGenerator`.
2. Instantiate the new generator in the `PropGenerators.all` static map, mapping it to its `GeneratorId`.
3. If the new generator belongs to specific categories, ensure its `categories` property is correctly set within the generator instance.

## Contracts & pitfalls
- The static map `PropGenerators.all` must contain an entry for every `GeneratorId` that is expected to be used by `PropGenerators.get()`.
- The `PropGenerator` instances stored in `PropGenerators.all` must correctly expose the `categories` property for `PropGenerators.for()` to function correctly.

## Configuration
No configuration.
