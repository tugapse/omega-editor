# PickOrder (`src/editor/viewport/scene-editor/pick-order.ts`)

This file defines the structure and logic for determining the correct picking order of entities during a rendering pass, separating 3D and 2D elements for accurate interaction detection.

## Look here to
- how to structure the data returned by a picking pass (`PickItem<T>`)
- how to generate the ordered list of pickable items from a collection of entities (`PickOrder.of`)
- what constitutes a "flat" renderer that is subject to 2D sorting (`PickOrder.isFlat`)
- how the sorting logic prioritizes 3D objects over 2D objects in the final pick order

## Not here
- The definition of `RendererBehaviour`, `SpriteRendererBehaviour`, `SpriteShapeBehaviour`, or `TilemapBehaviour` themselves (these are imported from `omega-game-engine`).
- The specific drawing order logic within individual renderer types.

## How it works
### Generating the Pick Order
1. Iterate over the input `objects` array using `PickOrder.of`.
2. For each `entity`, retrieve its `renderer` using the provided `rendererOf` function.
3. Determine if the renderer is "flat" using `PickOrder.isFlat(renderer)`.
4. Create a `PickItem` containing the entity, renderer, and flags (`flat`, `alphaTest`).
5. Items are segregated into `solid` (3D) and `flat` (2D) arrays.
6. The `flat` array is sorted based on `renderer.drawOrder` (ascending, meaning lower drawOrder is drawn first/is "behind").
7. The final result is constructed by concatenating the `solid` array followed by the sorted `flat` array (`[...solid, ...flat]`).

## Changing it
### Changing the definition of a "flat" renderer
1. Modify `PickOrder.isFlat` to include or exclude specific renderer types.
2. Ensure any downstream logic relying on the separation of solid vs. flat items is updated if the classification changes.

### Altering the 2D picking sort order
1. Modify the comparison function within `PickOrder.of` for the `flat` array sort.
2. If the desired order changes from back-to-front (based on `drawOrder`), update the sort logic accordingly.

## Contracts & pitfalls
- The `id` assigned to a `PickItem` is 1-based and corresponds to the index in the input `objects` array.
- The sorting of the `flat` array relies on `renderer.drawOrder` being consistent and meaningful across all 2D renderers.
- The final order guarantees that all solid (3D) items are picked before any flat (2D) items.
- The stability of `Array.sort` is relied upon to maintain the scene's original order for items with equal `drawOrder`.

## Configuration
No configuration.
