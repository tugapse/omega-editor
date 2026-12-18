# TreeSelection (`src/editor/scene/tree/tree-selection.ts`)

This class manages the selection state within the scene tree, tracking a set of selected entity IDs, a primary focus ID, and an anchor ID for range operations.

## Look here to
- How to programmatically select a single entity ID, or clear all selections.
- How to implement multi-selection toggling behavior for entity IDs.
- How to define a selection range based on a list of IDs while preserving the starting point.
- How to filter the current selection based on whether entities still exist in the scene.

## Not here
- The definition of an entity ID (string).
- The logic for rendering the selection in the inspector (this class only holds the IDs).

## How it works
### Setting selection to a single ID
1. Call `only(id)`: The internal `ids` set is replaced with a new set containing only `id` (or an empty set if `id` is null).
2. `primary` and `anchor` are both set to the provided `id`.

### Toggling an ID's selection state
1. Check if `id` is in `this.ids`.
2. If present: `id` is deleted from `this.ids`. If `id` was the `primary`, `primary` is updated to the last element of the remaining selection or null.
3. If absent: `id` is added to `this.ids`, and `primary` is set to `id`.
4. `anchor` is always set to `id` after the toggle operation.

### Setting selection by range
1. Call `range(ids, id)`: If `ids` is empty, `only(id)` is called.
2. `this.ids` is set to a new Set constructed from the input `ids` array.
3. `primary` is set to the provided `id`.
4. `anchor` is set to the existing `this.anchor` or defaults to `id` if `this.anchor` was null.

### Filtering selection by existence
1. Call `keepOnly(exists)`: Iterates over a copy of `this.ids`.
2. If `exists(id)` returns false for an ID, that ID is deleted from `this.ids`.
3. If `this.primary` is present but no longer in `this.ids`, `primary` is set to the last element of the remaining selection or null.
4. If `this.anchor` is present but no longer in `this.ids`, `anchor` is set to `this.primary`.

## Changing it
### Modifying the primary selection shift upon removal
1. Modify the logic within `toggle(id)` where `this.ids.delete(id)` occurs.
2. Adjust the line `this.primary = this.list().at(-1) ?? null;` if a different fallback mechanism for `primary` is required when the primary is removed.

### Changing how range selection initializes the anchor
1. Modify the logic within `range(ids, id)` to alter how `this.anchor` is determined when `this.anchor` is null.
2. If the desired behavior is to always use the new `id` as the anchor when the old anchor is missing, change `this.anchor = anchor ?? id;` to `this.anchor = id;`.

## Contracts & pitfalls
- The `primary` selection is always the last element of the selection list if the current primary is removed via `toggle`.
- `anchor` is set to the ID being toggled/ranged, which dictates the starting point for subsequent range operations.
- When using `keepOnly`, if the primary or anchor is removed, the fallback logic relies on `this.list().at(-1) ?? null` to find the next logical focus.
- `range` operation preserves the old `anchor` unless it was null.

## Configuration
No configuration.
