# TextInputInspector (`src/editor/inspectors/controls/text-input-inspector/text-input-inspector.ts`)

This component renders and manages an input field within an inspector panel, supporting both string and numeric values, with specialized handling for numeric adjustments via drag events.

## Look here to
- How to configure the input to accept only numeric values?
- Where is the logic for applying a scaling factor during a drag adjustment?
- How to trigger an external change event when the text input is modified?
- What are the default precision settings for numeric inputs?

## Not here
- The definition of the `DragEventData` structure: see [editor/shared/directives/mouse-drag.directive.md](/editor/shared/directives/mouse-drag.directive.md).
- The main application entry point or overall component structure: see [main.md](/main.md).

## How it works
### Handling standard input change
1. The `onChange($event: Event)` method is called when the underlying HTML input changes.
2. It reads the raw value from the event target.
3. If `isNumber` is true, the raw value is converted to a `Number`; otherwise, it remains as is.
4. The component's internal `value` is updated.
5. The `change` event is emitted with the resolved `value`.

### Handling numeric drag adjustment
1. The `onDrag($event: DragEventData)` method is called when a drag event occurs.
2. It checks if `this.isNumber` is true.
3. If true, a `newValue` is calculated by adding the product of `$event.deltaX` and `this.dragScale` to the current `this.value` (defaulting to 0 if `this.value` is falsy).
4. The result is fixed to `this.numberDecimals` places and cast to a `number`.
5. The component's `value` is updated, and the `change` event is emitted.

## Changing it
### Modifying numeric precision
1. Update the `numberDecimals` input property to change the rounding behavior.
2. Ensure the `onDrag` method correctly uses the new `this.numberDecimals` value for `toFixed()`.

### Changing drag sensitivity
1. Modify the `dragScale` input property to alter how much the value changes per unit of drag movement.
2. Verify that the `onDrag` method correctly incorporates `this.dragScale` into the calculation.

## Contracts & pitfalls
- The `onChange` method assumes that if `isNumber` is true, the DOM element's `.value` can be reliably converted to a number via `Number()`.
- The `onDrag` method relies on `this.value` being a valid number or 0 for the calculation; if `this.value` is null/undefined, it defaults to 0.
- The `change` output event emits the final, processed `this.value` (string or number), which consumers must handle accordingly.

## Configuration
No configuration.
