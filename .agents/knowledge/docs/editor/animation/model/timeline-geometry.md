# TimelineGeometry (`src/editor/animation/model/timeline-geometry.ts`)

This file defines geometric calculations and constants necessary for rendering and interacting with the timeline ruler in the editor.

## Look here to
- How to convert time values (seconds) to pixel positions on the timeline ruler.
- What the appropriate zoom level should be to display a clip of a certain duration within a given width.
- How to generate the visual marks for the timeline ruler up to a specific time.
- What the minimum and maximum zoom levels are for timeline rendering.

## Not here
- The definition of a `RulerMark` structure itself (it is an exported interface).
- The logic for calculating the step size used in `marks` (it is internal to `step`).

## How it works
### Calculating X position from Time
1. Call `TimelineGeometry.toX(time, zoom)`: This takes a `time` (in seconds) and a `zoom` factor and returns the corresponding pixel `x` coordinate, offset by `TIMELINE_START`.

### Calculating Time from X position
1. Call `TimelineGeometry.toTime(x, zoom)`: This takes a pixel `x` coordinate and a `zoom` factor and returns the corresponding time in seconds, ensuring the result is not negative.

### Determining Zoom Level
1. Call `TimelineGeometry.zoom(value)`: This clamps an input `value` between `MIN_ZOOM` and `MAX_ZOOM`.
2. Call `TimelineGeometry.fit(duration, width)`: This calculates the necessary zoom by dividing the available width (minus a fixed offset) by the clip duration (or a minimum of 0.01), and then clamps the result using `zoom`.

### Generating Timeline Marks
1. Call `TimelineGeometry.marks(until, fps, zoom)`: This first calls `TimelineGeometry.step(fps, zoom)` to determine the appropriate time interval step.
2. It then iterates, calculating time points based on the step and a derived `parts` value.
3. For each time point, it generates a `RulerMark`, calculating the `x` position using `toX` and determining the `label` using `label`, which formats the time into a string like "Xs".

### Calculating Step Size
1. Call `TimelineGeometry.step(fps, zoom)`: This function checks predefined frame intervals and second intervals against a threshold (`LABEL_ROOM`) scaled by the `zoom` factor to find the smallest appropriate interval. If no interval meets the criteria, it defaults to 600.

## Changing it
### Adjusting Zoom Limits
1. Modify `TimelineGeometry.MIN_ZOOM` or `TimelineGeometry.MAX_ZOOM` constants.
2. Verify that `TimelineGeometry.zoom` correctly clamps the input value.

### Changing Ruler Mark Generation Logic
1. Modify the logic within `TimelineGeometry.marks` to alter how `parts` is calculated or how the loop iterates.
2. Ensure the `TimelineGeometry.label` function still produces a readable string format.

## Contracts & pitfalls
- `TIMELINE_START` (12) and `LABEL_ROOM` (56) are fixed offsets that define the timeline's coordinate system origin and spacing requirements.
- `TimelineGeometry.toTime` guarantees a non-negative time output, even if the input `x` is less than `TIMELINE_START`.
- The `step` function relies on a hardcoded list of frame intervals and second intervals; changing these affects the granularity of the ruler marks.

## Configuration
No configuration.
