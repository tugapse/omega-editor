# NumberRangeInspector (`editor/components/inspector-components/number-range-inspector/number-range-inspector.ts`)

This component renders a UI element allowing users to inspect and modify a numerical range defined by the `NumberRange` object, supporting both slider interaction and label dragging.

## Look here to
- How to implement the virtual slide functionality by dragging the label element.
- Where to hook into the native HTML input element changes for value updates.
- How to ensure the UI updates correctly when the value is changed programmatically or via drag.
- Where the `NumberRange` object's min/max/step constraints are enforced during updates.

## Not here
- The definition or structure of `NumberRange`: provided by `omega-game-engine`.
- The HTML template structure: located in `./number-range-inspector.html`.
- The styling rules: located in `./number-range-inspector.scss`.

## How it works
### Initializing and Rendering
1. The component initializes, receiving `label` and `range` via `@Input()`.
2. It sets up listeners for label dragging (`startLabelDrag`) or handles native input events (`onSliderChange`, `onInputChange`).
3. The component uses `ChangeDetectionStrategy.Eager` to ensure immediate UI updates.

### Label Drag Flow
1. `startLabelDrag` is called on a mouse event, setting `isDraggingLabel = true` and capturing the initial mouse position (`lastX`).
2. Global `mousemove` and `mouseup` listeners are attached to the `window` using `renderer.listen`.
3. `handleLabelMove` calculates the change in position (`deltaX`) and maps this pixel change to a change in the range value based on `pixelsForFullRange` and `rangeSpan`.
4. The calculated `newValue` is passed to `clampAndRound` to respect `range.min` and `range.max` and apply `range.step` rounding.
5. If the value changes, `updateValue` is called, which emits `rangeChange` and updates the underlying slider element's value.
6. `stopLabelDrag` is called on `mouseup`, cleaning up listeners and restoring the body cursor.

### Native Input Flow
1. `onSliderChange` or `onInputChange` captures the event from the native input element.
2. The input value is parsed to a float and passed to `updateValue`.
3. `updateValue` validates the input, updates `this.range.value`, emits `rangeChange`, and manually sets the slider input's value to reflect the change.

## Changing it
### Adjusting the drag sensitivity
1. Modify the `pixelsForFullRange` constant inside `handleLabelMove` to change how many pixels correspond to the full range span.
2. If the range calculation logic needs to change, modify `handleLabelMove` to use different scaling factors.

### Changing how value updates are propagated
1. Modify `updateValue` to emit a different event or call a different service instead of `rangeChange.emit(this.range)`.
2. If the slider UI needs to be updated differently after a value change, modify the logic inside `updateValue` that checks for `this.sliderInput?.nativeElement`.

## Contracts & pitfalls
- The component assumes `this.range` is always available when drag or input events fire; if `range` is null/undefined, operations will fail or silently return.
- The `clampAndRound` method strictly enforces `range.min`, `range.max`, and `range.step` on any input value, preventing out-of-bounds or non-stepped values from being set.
- Changes to the `NumberRange` structure (e.g., adding a new property) require updating the logic in `handleLabelMove` and `clampAndRound` to utilize the new data.
- The component relies on `NgZone` to wrap state updates triggered by DOM events (`handleLabelMove`, `onSliderChange`) to ensure Angular change detection runs correctly.

## Configuration
No configuration.
