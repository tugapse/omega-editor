# UiAnchors (`src/editor/inspectors/ui-inspector/ui-anchors/ui-anchors.ts`)

This component displays and allows modification of the anchor point, position, and size constraints of a `UiRect` within the editor interface.

## Look here to
- determine the current anchor (`UiAnchor`) of a `UiRect` based on its properties.
- implement logic to change the anchor point of a `UiRect` via mouse interaction.
- modify the position or size components of a `UiRect` using input fields.
- adjust the margins of a `UiRect` along specific axes.

## Not here
- The definition of available anchor types (`UiAnchor`, `PLACES`, `STRETCHES`) is defined internally but relates to the engine's geometry.
- The mechanism for tracking changes is handled by `RectHistoryService` ([editor/ui/rect-history.service.md]).
- Internationalization strings are sourced via `scoped` ([i18n/i18n.md]).

## How it works
### Initializing the component state
1. The component initializes by injecting `RectHistoryService` to manage state changes.
2. It defines fixed arrays `PLACES` and `STRETCHES` containing possible anchor types.
3. It calculates the `current` anchor by calling `RectAxis.anchorOf` on the input `rect` using the combined list of `PLACES` and `STRETCHES`.

### Anchoring a rectangle via mouse event
1. The `anchor` method is called upon a mouse event.
2. It retrieves the `room` context from the `UiCanvas` associated with the `rect.parent`.
3. If `event.shiftKey` is true or `room` is null, `rect.anchorTo(anchor)` is called, setting the anchor directly.
4. Otherwise, it calculates the min/max corners using `RectAxis.corners(anchor)` and calls `rect.moveAnchors(min, max, room)` to move the rectangle to the specified anchor point within the room.

### Setting a specific property point
1. The `setPoint` method parses the input value using `UiFields.parse`.
2. If parsing is successful, it calls `this.change` to update the specific property (`position`, `size`, or `pivot`) for the given `axis` on the `rect`.

### Setting margins
1. The `setMargin` method parses the input value using `UiFields.parse`.
2. If parsing is successful, it calls `this.change` to update the margins on the `rect` for the specified `axis` and `side`.

## Changing it
### Changing the available anchor types
1. Modify the `PLACES` or `STRETCHES` constant arrays.
2. If new anchors are added, ensure they are compatible with `RectAxis.anchorOf` and `RectAxis.corners`.
3. Update the template (`./ui-anchors.html`) to expose the new options to the user.

### Modifying how anchoring behaves with Shift key
1. Change the condition `if (event.shiftKey || !room)` within the `anchor` method.
2. If the logic changes, verify that the resulting call to `rect.anchorTo(anchor)` or `rect.moveAnchors(min, max, room)` still produces the desired visual outcome.

## Contracts & pitfalls
- The input `rect` must be provided and must have a `parent` property that allows access to its `UiCanvas` and `room`.
- `UiFields.parse` must successfully parse the input from `HTMLInputElement` for `setPoint` and `setMargin` to avoid state changes.
- The `change` method relies on `RectHistoryService` to correctly handle the `edit` function applied to `rect.parent`.
- The `anchor` method assumes `RectAxis.corners(anchor)` returns valid min/max values when `shiftKey` is false.

## Configuration
No configuration.
