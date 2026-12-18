# NumberRangeInspector (`editor/inspectors/controls/number-range-inspector/number-range-inspector.ts`)

This component handles the visual representation and user interaction for editing a numerical range, supporting input via a slider, text field, and direct label dragging.

## Look here to
- How do I implement the drag-and-drop functionality on the label area to change the range value?
- Where is the logic to ensure the value is clamped between `range.min` and `range.max`?
- How should I hook up the component to emit a `NumberRange` change event?
- What is the mechanism for synchronizing the slider input element when the value is updated programmatically?

## Not here
- The definition of `NumberRange` itself: defined in `omega-game-engine`.
- The HTML structure and styling: defined in `./number-range-inspector.html` and `./number-range-inspector.scss`.

## How it works
### Native Element Input Flow
1. User interacts with the native slider or text input, triggering `onSliderChange` or `onInputChange`.
2. These handlers call `updateValue(newValue)`, passing the parsed float value.
3. `updateValue` checks if the value is valid and different from `this.range.value`.
4. If valid, `this.range.value` is updated, `rangeChange` is emitted, and the slider UI element is explicitly set to the new value.
5. `this.cdr.detectChanges()` is called to reflect the change in the view.

### Label Drag Flow
1. User clicks the label area, calling `startLabelDrag(event)`.
2. `startLabelDrag` sets `isDraggingLabel` to true and attaches global `mousemove` and `mouseup` listeners to the `window`.
3. During movement, `handleLabelMove(event)` calculates `deltaX` relative to `lastX`.
4. A new value is calculated based on `deltaX` scaled against a fixed `pixelsForFullRange` (200) and the range span.
5. The value is processed by `clampAndRound`, and if different, `updateValue(newValue)` is called.
6. When the mouse is released, `stopLabelDrag()` is called, which cleans up the global listeners and restores the body cursor.

## Changing it
### Adjusting the Label Drag Sensitivity
1. Modify the `pixelsForFullRange` constant inside `handleLabelMove` to change how many pixels correspond to the full range span.
2. Ensure the `range.max - range.min` calculation in `handleLabelMove` correctly reflects the desired range boundaries.

### Changing Value Update Trigger
1. Modify `updateValue` to only emit `rangeChange` if a specific condition (e.g., validation success) is met, rather than just checking if the value is different.
2. If changing the trigger, ensure `this.cdr.detectChanges()` is called appropriately after the state change.

## Contracts & pitfalls
- The component relies on the input `range` object being non-null and having `min`, `max`, `value`, and `step` properties defined by `NumberRange`.
- The label drag calculation uses a hardcoded `pixelsForFullRange` of 200; changing this affects the perceived sensitivity of the drag.
- Changes to `this.range.value` must be synchronized to the native slider element via `this.sliderInput.nativeElement.value = value.toString()` within `updateValue` to prevent UI desync.
- Global mouse listeners are attached to `window` during drag; failure to call `destroyListeners()` in `ngOnDestroy` will cause memory leaks.

## Configuration
No configuration.
