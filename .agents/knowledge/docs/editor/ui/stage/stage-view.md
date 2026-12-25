# StageView (`src/editor/ui/stage/stage-view.ts`)

This class manages the scaling (zoom) and positioning (origin) of the editable screen within the overall UI viewport.

## Look here to
- How to force the stage to fit the current view dimensions automatically.
- How to programmatically zoom the stage while keeping a specific point under the cursor stationary.
- How to translate or pan the stage view by specified pixel offsets.
- Where the minimum and maximum allowed zoom levels are defined.

## Not here
- The definition of `UiPoint` or `UiViewport` structures; these are imported from `omega-game-engine`.

## How it works
### Calculating initial viewport fit
1. If `this.zoom` is `null`, the `viewport` method calculates the required zoom by finding the minimum ratio between available space (`width - MARGIN * 2` / `screen.x`) and (`height - MARGIN * 2` / `screen.y`).
2. The calculated zoom is clamped between `MIN_ZOOM` and `MAX_ZOOM` using `StageView.clamp`.
3. The `origin` is then calculated to center the screen within the viewport using the determined zoom.
4. The resulting `UiViewport` is returned containing the calculated zoom and origin.

### Zooming at a point
1. The `zoomAt` method calculates the new zoom factor by multiplying the current zoom by the provided `factor` and clamping the result.
2. The scaling factor `k` is derived from the ratio of the new zoom to the old zoom.
3. The `this.zoom` is updated to the new clamped zoom.
4. The `this.origin` is adjusted to keep the point $(x, y)$ stationary during the zoom transformation.

### Panning the view
1. The `pan` method updates `this.zoom` to match the zoom level from the input `now` viewport.
2. The `this.origin` is updated by adding the provided pixel offsets ($\text{dx}, \text{dy}$) to the current origin coordinates.

## Changing it
### Adjusting viewport fitting logic
1. Modify the calculation inside `viewport` where `StageView.clamp` is called to change how the initial zoom is determined based on screen/view dimensions.
2. If the centering logic needs to change, modify the calculation of `this.origin` within `viewport`.

### Changing zoom constraints
1. Modify the constants `MIN_ZOOM` or `MAX_ZOOM` at the top of the file to alter the allowed zoom range.
2. If the clamping logic needs to be more complex, modify the private static method `StageView.clamp`.

## Contracts & pitfalls
- The `viewport` method relies on `this.zoom` being `null` to perform the initial fit calculation; if `this.zoom` is set, the initial fit logic is bypassed.
- `zoomAt` assumes the input `now: UiViewport` provides a valid, non-zero `now.zoom` for calculating the scaling factor $k$.
- The `origin` calculation in `viewport` uses `Math.round()`, which dictates the final pixel placement of the stage.

## Configuration
No configuration.
