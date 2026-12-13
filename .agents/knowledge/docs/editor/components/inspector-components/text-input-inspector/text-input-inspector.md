# TextInputInspector (`editor/components/inspector-components/text-input-inspector/text-input-inspector.ts`)

This component renders a text input element used within an inspector panel, supporting both direct text input and numerical input via drag gestures.

## Look here to
- change how the input value is parsed when `isNumber` is true
- modify the behavior when the input is manipulated via drag using `onDrag`
- adjust the precision of numbers when using drag input by changing `numberDecimals`
- change the component's visual presentation or reactivity by modifying its inputs or change detection strategy

## Not here
- implementation details of mouse dragging: handled by [editor/directives/mouse-drag.directive.md](/editor/directives/mouse-drag.directive.md)
- definition of the component's template structure: located in `./text-input-inspector.html`

## How it works
### Handling standard text/number input change
1. The user interacts with the input element, triggering the `onChange` method.
2. `onChange` reads the raw value from the event target.
3. If `isNumber` is true, the raw value is converted to a `Number`. Otherwise, it remains as is.
4. The component's internal `this.value` is updated, and the `change` event is emitted with the new value.

### Handling drag input change
1. The component receives a `DragEventData` via the `onDrag` method.
2. It checks if `this.isNumber` is true.
3. If true, it calculates `newValue` by adding the scaled deltaX (`$event.deltaX * this.dragScale`) to the current `this.value`.
4. `newValue` is fixed to `this.numberDecimals` precision and cast to a number.
5. `this.value` is updated, and the `change` event is emitted with the new numerical value.

## Changing it
### Altering number precision on drag
1. Modify the `numberDecimals` input property to control the rounding precision.
2. Ensure `onDrag` uses the new `this.numberDecimals` value for `toFixed()`.

### Changing input type behavior
1. Adjust the `isNumber` input property to switch between string and number handling.
2. Verify that `onChange` correctly casts the input to `Number` when `isNumber` is true.

## Contracts & pitfalls
- The `onChange` method assumes the event target has a `value` property accessible as `any`.
- When `isNumber` is true, the `onDrag` method relies on `this.value` being coercible to a number (`+this.value || 0`) for the initial calculation.
- The component emits `string | number` via the `change` output, so consumers must handle both types.

## Configuration
No configuration.
