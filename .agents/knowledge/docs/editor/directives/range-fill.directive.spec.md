# range-fill.directive.spec.ts (`editor/directives/range-fill.directive.spec.ts`)

This file contains unit tests for the `rangeFillDirective` and the `rangeFillPercent` utility function, verifying their behavior with range calculations and DOM manipulation.

## Look here to
- verify the calculation logic of `rangeFillPercent` for various inputs
- test how `RangeFillDirective` sets the `--slider-pos` CSS variable on an input element
- confirm that `rangeFillPercent` correctly handles empty min/max values
- check clamping behavior when the input value exceeds the defined range limits

## Not here
- The implementation of `RangeFillDirective` itself (see `editor/directives/range-fill.directive.ts`).
- The definition or usage of the `Host` component for testing purposes.

## How it works
### Testing rangeFillPercent
1. Call `rangeFillPercent` with string representations of value, min, and max.
2. Assert the returned percentage matches the expected calculation (e.g., `rangeFillPercent('15', '10', '30')` returns 25).
3. Test the fallback case where min and max are empty strings, expecting the value itself to be returned (e.g., `rangeFillPercent('40', '', '')` returns 40).
4. Test boundary conditions, ensuring values outside the range are clamped (e.g., `rangeFillPercent('50', '10', '30')` returns 100).

### Testing RangeFillDirective
1. Create a `Host` component fixture using `TestBed.createComponent(Host)`.
2. Detect changes to initialize the component and render the template.
3. Query the input element and assert that its `--slider-pos` style property is set correctly based on the initial `value` signal (e.g., 25% for a value of 15).
4. Update the `value` signal on the component instance and detect changes.
5. Assert that the `--slider-pos` style property updates correctly to reflect the new value (e.g., 100% when value is 30).

## Changing it
### Adjusting rangeFillPercent calculation logic
1. Modify the logic within `rangeFillPercent` (in `editor/directives/range-fill.directive.ts`) to change how the percentage is derived.
2. Update the corresponding test case in this file to reflect the new expected output for the specific test scenario being modified.

### Changing the default HTML behavior for rangeFillPercent
1. Modify the `rangeFillPercent` function to handle empty min/max differently than returning the value (in `editor/directives/range-fill.directive.ts`).
2. Update the test case `it('uses the HTML defaults when min and max are empty')` to assert the new expected behavior.

## Contracts & pitfalls
- The `rangeFillPercent` function expects its arguments to be strings, even if they represent numbers.
- The `RangeFillDirective` relies on the host element having an `<input type="range">` element in its template.
- The directive sets a CSS custom property (`--slider-pos`) which is read by other components/styles.
- The test setup uses a `signal` for the value, ensuring reactivity is tested correctly.

## Configuration
No configuration.
