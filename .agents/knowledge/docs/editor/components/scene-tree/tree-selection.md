# TreeSelection (`src/editor/components/scene-tree/tree-selection.ts`)

This class manages the selection state within the scene tree, tracking multiple selected entity IDs, a primary focus ID, and a starting anchor ID for range selections.

## Look here to
- How to implement Shift+click range selection logic
- How to handle entity deletion and prune the current selection
- How to change the behavior when toggling an ID using Ctrl+click
- What the primary selection ID represents after an item is removed via toggle
- How to force the selection to contain only a single specific ID

## Not here
- The definition of an entity ID string format
- The logic for rendering the selection state in the inspector
- The mechanism for triggering selection changes (e.g., mouse events)

## How it works
### Initializing Selection State
The class initializes with an empty set of IDs, null primary, and null anchor.

### Setting a Single Selection
Calling `only(id)` replaces all current IDs with the provided `id` (or an empty set if `id` is null), setting both `primary` and `anchor` to that `id`.

### Toggling an ID (Ctrl+click)
Calling `toggle(id)` checks if `id` exists in `ids`. If it exists, it is deleted, and if it was the `primary`, the `primary` is updated to the last remaining ID in the list or null. If it doesn't exist, it is added, and `primary` is set to `id`. The `anchor` is always updated to `id`.

### Range Selection (Shift+click)
Calling `range(ids, id)` replaces the entire selection with the provided `ids`. The `primary` is set to `id`, and the `anchor` is set to the existing `anchor` or `id` if no anchor existed.

### Pruning Selection (Entity Deletion)
Calling `keepOnly(exists)` iterates over all current IDs, removing any ID for which `exists(id)` returns false. If the `primary` or `anchor` is removed, they are updated to the last remaining ID or null.

## Changing it
### Modifying Range Selection Behavior
1. Modify the `range` method in `TreeSelection` to change how the `anchor` is determined when `ids` is provided.
2. Ensure any calling code that relies on the old anchor logic is updated.

### Changing Primary ID Update on Toggle
1. Modify the `toggle` method in `TreeSelection` to alter how `this.primary` is set when an ID is deleted.
2. Verify that the logic for finding the last element (`this.list().at(-1) ?? null`) still meets requirements.

## Contracts & pitfalls
- The `primary` selection is defined as the last clicked item in the current selection set, unless it is explicitly set by `only()` or `range()`.
- When an item is toggled out, the new `primary` defaults to the last element in the remaining selection list.
- The `anchor` is always set to the ID passed to `toggle` or `range`, unless `range` is called and an existing anchor is present.
- `keepOnly` relies entirely on the provided `exists` predicate; if it fails to correctly identify deleted entities, the selection will remain incorrect.

## Configuration
No configuration.
