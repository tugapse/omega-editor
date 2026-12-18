# prop-library.utils.spec.ts (`src/editor/terrain/inspector/prop-library/prop-library.utils.spec.ts`)

This file contains unit tests defining the expected behavior and contracts for the utility functions within the PropLibrary module.

## Look here to
- verify the initial asset selection logic when creating a new entry in `PropLibrary.newEntry`
- confirm how `PropLibrary.update` modifies an entry while preserving the original state of other entries
- check the logic for modifying layer indices using `PropLibrary.toggleLayer`
- understand how `PropLibrary.setSizeEnd` constrains size updates
- see how `PropLibrary.choices` combines built-in, project, and missing asset options

## Not here
- The actual implementation of `PropLibrary` or `BUILTIN_CHOICES` (these are imported from `./prop-library.utils`).
- The definition of the data structures used for prop entries.

## How it works
### Testing Entry Initialization
1. Call `PropLibrary.newEntry(name, asset)`: If an asset is provided, it is used; otherwise, the first asset from `BUILTIN_CHOICES` is used.
2. Call `PropLibrary.update(entries, index, updates)`: Creates a new array where the entry at `index` is updated with `updates`, while other entries remain unchanged.
3. Call `PropLibrary.remove(entries, index)`: Returns a new array excluding the entry at `index`.
4. Call `PropLibrary.toggleLayer(layers, propIndex)`: Returns a new list of layers after toggling the specified layer for the prop.
5. Call `PropLibrary.setSizeEnd(currentSize, startPropIndex, endPropIndex)`: Returns a new size array after applying constraints based on the specified indices.
6. Call `PropLibrary.choices(type, projectProps, currentAsset, missingAsset)`: Returns a list of choices, prioritizing built-ins, then project props, and finally the missing asset if applicable.

## Changing it
### Modifying Entry Creation Logic
1. Locate `PropLibrary.newEntry` usage within the tests.
2. Adjust the expected return values in the tests to reflect the desired new behavior of `PropLibrary.newEntry`.
3. Ensure corresponding tests are updated to validate the new logic path.

## Contracts & pitfalls
- The tests confirm that `PropLibrary.update` creates a copy of the entry being modified, ensuring the original entry in the input array remains untouched.
- `PropLibrary.setSizeEnd` enforces constraints on size updates, preventing size ends from crossing.
- `PropLibrary.choices` has a specific ordering: built-ins first, then project props, then the missing asset.

## Configuration
No configuration.
