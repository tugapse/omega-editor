# SortingLayerEdits (`editor/project/sorting-layer-edits.ts`)

This file provides static utility methods for manipulating the ordered list of sorting layers used within the editor project.

## Look here to
- How to add a new sorting layer name that doesn't conflict with existing layers.
- How to rename an existing sorting layer while respecting naming constraints.
- How to remove a specific sorting layer from the current list.
- How to shift a sorting layer one position forward or backward in the layer stack.

## Not here
- The definition or usage of `SortingLayers.DEFAULT` is handled by the `omega-game-engine` module.
- The actual list of layers is managed externally; this class only performs transformations on the input array.

## How it works
### Adding a new layer
1. Call `SortingLayerEdits.add(layers, base)` with the current `layers` array and a desired `base` name.
2. The method iteratively checks if `base`, `base 2`, `base 3`, etc., already exist in `layers`.
3. The first non-conflicting name found is appended to the end of the `layers` array and returned.

### Renaming a layer
1. Call `SortingLayerEdits.rename(layers, from, to)` with the current `layers` array, the `from` name, and the target `to` name.
2. It checks if `to` is empty, if `from` is `SortingLayers.DEFAULT`, or if `to` already exists in `layers` (and `to` is not equal to `from`).
3. If checks pass, it maps over the layers, replacing `from` with `to`; otherwise, it returns `null`.

### Removing a layer
1. Call `SortingLayerEdits.remove(layers, name)` with the current `layers` array and the `name` to remove.
2. If `name` is `SortingLayers.DEFAULT`, the original array is returned unchanged.
3. Otherwise, it filters the array to exclude the specified `name` and returns the new array.

### Moving a layer
1. Call `SortingLayerEdits.move(layers, name, by)` with the current `layers` array, the `name` to move, and the direction (`-1` or `1`).
2. It finds the index `i` of `name` and calculates the target index `j = i + by`.
3. If `i` is invalid, or if `j` is out of bounds (`< 0` or `>= out.length`), the original array is returned.
4. Otherwise, the elements at indices `i` and `j` are swapped in a copy of the array, and the new array is returned.

## Changing it
### Modifying layer naming conventions
1. Change the logic inside `SortingLayerEdits.add` to alter how the suffix (`n++`) is generated or checked.
2. Ensure any calling code that relies on the specific naming pattern (e.g., expecting `base 2` to be the next available) is updated.

### Changing layer removal behavior
1. Modify `SortingLayerEdits.remove` to handle `SortingLayers.DEFAULT` differently (e.g., allow removal or require a specific flag).
2. Update any calling code that relies on `SortingLayers.DEFAULT` being immutable in the layer list.

## Contracts & pitfalls
- `SortingLayerEdits.add` always appends the new layer to the end of the provided list.
- `SortingLayerEdits.rename` returns `null` if the target name is empty, if the source is `SortingLayers.DEFAULT`, or if the target name already exists in the list (and is not the source name).
- `SortingLayerEdits.move` returns the original array if the specified layer `name` is not found or if the target index `j` falls outside the bounds of the layer list.
- The layer list is always treated as an ordered sequence where the end of the array is the highest visual layer (back to front).

## Configuration
No configuration.
