# TerrainPropLibrary (`src/editor/terrain/inspector/prop-library/terrain-prop-library.ts`)

This component manages the list of terrain properties (props) that a terrain behavior scatters or uses, allowing configuration of which props are active, their parameters, and their layer assignments.

## Look here to
- How to change the default prop category displayed in the library.
- Where to modify the maximum number of entries allowed in the prop library.
- How to trigger an update to the parent component with the modified list of terrain entries.
- How to implement logic for adding a new terrain prop entry when the limit is not reached.
- How to handle user input changes for 'weight', 'slope', 'size', or 'heights' parameters for an entry.

## Not here
- The definition of a `TerrainPropEntry` structure: see `omega-game-engine`.
- The logic for determining available prop choices based on category: see `PropLibrary.choices` in `./prop-library.utils`.
- The visual representation of icons: see `app/components/icon/icon.md`.
- The implementation details of the ChipToggleList component: see `editor/inspectors/controls/chip-toggle-list/chip-toggle-list.md`.

## How it works
### Initialization and Data Binding
1. The component initializes by injecting `TerrainPropCatalogService` to access prop definitions.
2. The `category$` signal defaults to `'tree'`, which drives the `props` computed signal, fetching available props from the catalog based on the current category.
3. Input properties `category`, `entries`, and `layers` are set, and the `entriesChange` output is ready to emit updates.

### Modifying the Prop Library
1. To add an entry, `add()` checks if `entries.length < MAX_ENTRIES`. If true, it sets `open` to the new index and emits a new array containing the existing entries plus a newly created entry via `PropLibrary.newEntry`.
2. To remove an entry, `remove(index)` sets `open` to -1 and emits the array resulting from `PropLibrary.remove(this.entries, index)`.
3. To modify an entry, `set(index, change)` emits the array resulting from `PropLibrary.update(this.entries, index, change)`.

### Handling Specific Input Changes
1. `setAsset(index, e)` reads the selected value from an HTMLSelectElement and calls `set` to update the entry's `asset`.
2. `setNumber(index, key, e)` reads a numeric value from an HTMLInputElement and calls `set` if the value is finite.
3. `setSize(index, end, e)` reads a numeric value and calls `set` using `PropLibrary.setSizeEnd` to update the entry's `size`.
4. `toggleSlope(index)` calls `set` to toggle the `slope` property between `35` and `undefined`.
5. `toggleHeights(index)` calls `set` to toggle the `heights` property between `undefined` and `[-1000, 1000]`.
6. `setHeight(index, end, e)` reads a numeric value and calls `set` using `PropLibrary.setSizeEnd` to update the entry's `heights`.
7. `toggleLayer(index, layer)` calls `set` using `PropLibrary.toggleLayer` to update the entry's `layers`.

## Changing it
### Changing the default prop category
1. Modify the initial value of `category$` in `TerrainPropLibrary` from `'tree'` to the desired `PropCategory`.
2. Ensure the new category is correctly defined in `editor/props/prop-types.ts`.

### Limiting the maximum number of entries
1. Update the `MAX_ENTRIES` constant in `./prop-library.utils`.
2. If the change affects UI constraints, review the template in `./terrain-prop-library.html`.

### Implementing a custom entry creation logic
1. Modify the `add()` method in `TerrainPropLibrary`.
2. Replace the call to `PropLibrary.newEntry(...)` with custom logic to construct the new `TerrainPropEntry`.
3. Ensure the new entry conforms to the expected structure used by `PropLibrary.update` and `PropLibrary.remove`.

## Contracts & pitfalls
- The `category` input must be provided (`required: true`).
- The component relies on `PropLibrary.choices` correctly mapping `labelKey`s from `PropChoice` to displayable strings via `tr()`.
- Input changes are propagated via `entriesChange` using the array returned by `PropLibrary.update`, `PropLibrary.remove`, or the new entry array from `add()`.
- Input handlers like `setNumber` and `setHeight` only update if the parsed value is `Number.isFinite(v)`.
- The `open` state is managed internally to control which entry is focused/open, and it is reset to `-1` upon removal.

## Configuration
No configuration.
