# PropLibraryUtils (`src/editor/terrain/inspector/prop-library/prop-library.utils.ts`)

This file provides pure utility functions and a `PropLibrary` class for managing and manipulating collections of terrain prop entries within a terrain behavior.

## Look here to
- How to create a new `TerrainPropEntry` for a specific terrain category.
- Where to find the default built-in prop options for each terrain category (e.g., 'tree', 'grass').
- How to update an existing `TerrainPropEntry` while ensuring immutability.
- How to toggle a specific layer on or off for a prop entry's layers.
- What the default size ranges are for new prop entries per category.
- How to generate the complete list of prop choices for an entry, including built-ins and project-specific props.

## Not here
- The definition of `TerrainPropEntry` itself (see `omega-game-engine`).
- The definition of `PropCategory` (see [editor/props/prop-types.md](/editor/props/prop-types.md)).
- The logic for rendering or applying these prop entries in the terrain editor.

## How it works
### Creating a new entry
1. Call `PropLibrary.newEntry(category, first?)`.
2. If `first` is provided, use it as the asset; otherwise, use the first asset from `BUILTIN_CHOICES[category]`.
3. The resulting entry is initialized with default weight (1), empty layers, the category's default size range from `NEW_SIZE`, and `enabled: true`.

### Updating an entry
1. Call `PropLibrary.update(entries, index, change)`.
2. The function maps over the input `entries`.
3. If the index matches, a new entry is created by spreading the old entry and applying `change`.
4. Specific logic handles deleting `heights` if `change.heights` is falsy, and deleting `slope` if `change.slope` is undefined.
5. All other entries are returned unchanged.

### Removing an entry
1. Call `PropLibrary.remove(entries, index)`.
2. The function filters the input `entries`, excluding the entry at the specified `index`.

### Toggling a layer
1. Call `PropLibrary.toggleLayer(layers, layer)`.
2. If the `layer` is present in `layers`, it is filtered out.
3. If the `layer` is not present, it is added to `layers` and the resulting array is sorted numerically.

### Setting a size end
1. Call `PropLibrary.setSizeEnd(size, end, value)`.
2. A copy of the `size` range is created.
3. The specified end (`end`) is set to `value`.
4. A check ensures that if the new values cross (`next[0] > next[1]`), the opposite end is adjusted to `value` to maintain order.

### Generating prop choices
1. Call `PropLibrary.choices(category, props, current, missingLabel)`.
2. All choices are combined: `BUILTIN_CHOICES[category]` and the provided `props`.
3. The function checks if any combined choice matches the `current` asset.
4. If a match is found, the combined list is returned; otherwise, a new choice entry containing the `current` asset and `missingLabel` is appended to the list.

## Changing it
### Modifying default built-in props
1. Update the `BUILTIN_CHOICES` constant in this file to change the default assets or labels for a category.
2. If changing a category, ensure the corresponding `PropCategory` from [editor/props/prop-types.md](/editor/props/prop-types.md) is correct.

### Changing default size ranges
1. Modify the `NEW_SIZE` constant in this file to alter the initial `[min, max]` size for a specific `PropCategory`.

## Contracts & pitfalls
- All methods in `PropLibrary` are pure; they always return a new array or object and never mutate the input `entries` or `layers`.
- `PropLibrary.update` relies on the caller providing a valid `index` within the bounds of the `entries` array.
- `PropLibrary.setSizeEnd` assumes that the initial `size` range is valid (i.e., `size[0] <= size[1]`).
- `PropLibrary.choices` relies on `missingLabel` being a valid label key if the current asset is not found in the built-ins or project props.

## Configuration
No configuration.
