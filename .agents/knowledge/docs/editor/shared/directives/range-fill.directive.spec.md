# RangeFillDirectiveSpec (`editor/shared/directives/range-fill.directive.spec.ts`)

This file contains unit tests for the `RangeFillDirective`, specifically verifying its `percent` utility function and its behavior in setting CSS variables on an input range element.

## Look here to
- verify the calculation logic of `RangeFillDirective.percent` for standard ranges
- check how `RangeFillDirective.percent` handles cases where min or max range boundaries are not provided
- confirm that `RangeFillDirective` correctly applies the `--slider-pos` CSS variable based on the bound value
- test boundary conditions like values outside the min/max range or zero-width ranges

## Not here
- The implementation details of `RangeFillDirective` itself (the directive logic)
- The definition of the `Host` component used solely for testing purposes

## How it works
### Testing RangeFillDirective.percent
1. Call `RangeFillDirective.percent(value, min, max)` with string inputs.
2. The function calculates the percentage fill based on the provided values.
3. If `min` and `max` are empty strings, the function returns the `value` as the percentage.
4. Boundary checks ensure the result is clamped (e.g., 100% if value exceeds max, 0% if value is below min).

### Testing RangeFillDirective
1. Create a `Host` component fixture using `TestBed.createComponent(Host)`.
2. Detect changes (`fixture.detectChanges()`) to initialize the component and directive binding.
3. Assert that the input element's style property `--slider-pos` matches the expected percentage derived from the initial signal value.
4. Update the signal value using `fixture.componentInstance.value.set(newValue)`.
5. Detect changes again (`fixture.detectChanges()`) and assert that `--slider-pos` reflects the new value.

## Changing it
### Adjusting `RangeFillDirective.percent` calculation
1. Modify the logic within `RangeFillDirective.percent` to alter how the percentage is calculated from the input strings.
2. Update the corresponding `it` blocks in the `describe('RangeFillDirective.percent', ...)` suite to reflect the new expected outputs.

### Changing CSS variable application
1. Modify the logic within `RangeFillDirective` to change which CSS variable is set or how it is calculated.
2. Update the assertions in the `describe('RangeFillDirective', ...)` suite to check for the new expected CSS variable value or calculation.

## Contracts & pitfalls
- `RangeFillDirective.percent` expects `value`, `min`, and `max` to be passed as strings, even if they represent numbers.
- The test setup relies on the `Host` component correctly binding the signal value to the input element.
- The directive relies on setting the `--slider-pos` CSS variable on the host element.

## Configuration
No configuration.
