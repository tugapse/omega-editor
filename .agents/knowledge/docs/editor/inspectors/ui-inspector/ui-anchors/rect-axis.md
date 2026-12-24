# RectAxis (`editor/inspectors/ui-inspector/ui-anchors/rect-axis.ts`)

This file provides static utility methods for calculating and setting the positional and size relationships (margins and anchors) of a `UiRect` along a specified axis ('x' or 'y').

## Look here to
- calculate the start and end margins of a `UiRect` along an axis using `RectAxis.margins`
- determine if a `UiRect` matches a predefined `UiAnchor` using `RectAxis.anchorOf`
- find the corner points (`min` and `max` `UiPoint`) corresponding to a `UiAnchor` using `RectAxis.corners`
- adjust the size and position of a `UiRect` based on calculated margins using `RectAxis.setMargins`

## Not here
- The definition or structure of `UiRect`, `UiAnchor`, or `UiPoint` (these are imported from `omega-game-engine`).
- The logic for how `UiAnchor` objects are created or managed (they are passed into `RectAxis.anchorOf`).

## How it works
### Calculating Margins
1. Call `RectAxis.margins(rect, axis)`: Calculates the start margin based on `rect.position[axis]`, `rect.size[axis]`, and `rect.pivot[axis]`.
2. The end margin is derived from the start margin and the rectangle's size.

### Setting Margins
1. Call `RectAxis.setMargins(rect, axis, { start, end })`: Updates `rect.size[axis]` using the sum of `start` and `end`.
2. Updates `rect.position[axis]` based on the new size and the `rect.pivot[axis]`.

### Finding Anchor Match
1. Call `RectAxis.anchorOf(rect, all)`: Iterates through the provided `all` array of `UiAnchor`s.
2. For each anchor, it calculates the anchor's corners using `RectAxis.corners(a)`.
3. It checks if the calculated corners exactly match `rect.anchorMin` and `rect.anchorMax`.
4. Returns the matching `UiAnchor` or `null`.

## Changing it
### Modifying Margin Calculation Logic
1. Adjust the formula within `RectAxis.margins` to change how `start` or `end` are derived from `rect.position`, `rect.size`, or `rect.pivot`.
2. If the change affects how the resulting size is interpreted, update the logic in `RectAxis.setMargins` to ensure consistency.

## Contracts & pitfalls
- `RectAxis.margins` assumes `rect.position`, `rect.size`, and `rect.pivot` are valid numerical arrays/objects as defined by `UiRect`.
- `RectAxis.anchorOf` relies on an exact match of both `anchorMin` and `anchorMax` coordinates; floating-point inaccuracies could cause false negatives.
- `RectAxis.corners` relies on `new UiRect().anchorTo(anchor)` correctly interpreting the `UiAnchor` structure to derive the corresponding `UiRect` boundaries.

## Configuration
No configuration.
