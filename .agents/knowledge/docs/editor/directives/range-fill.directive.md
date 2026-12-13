# RangeFillDirective (`src/editor/directives/range-fill.directive.ts`)

This file implements an Angular directive that dynamically sets a CSS custom property (`--slider-pos`) on a native range input element to visually fill the track up to the thumb, compensating for WebKit's lack of native progress pseudo-elements.

## Look here to
- How to modify the calculation of the percentage position for a range input.
- Where to apply the `--slider-pos` style property on a range input element.
- How to ensure the directive updates correctly when the view checks run.

## Not here
- The definition or usage of the Angular `Directive` decorator or `AfterViewChecked` lifecycle hook.
- The definition of the `ElementRef` or `inject` mechanism.

## How it works
### Directive Update Flow
1. The `RangeFillDirective` is applied to an `<input type=range>`.
2. `ngAfterViewChecked` is called, which triggers `update()`.
3. `update()` calls `rangeFillPercent` using the input's current `value`, `min`, and `max`.
4. If the calculated percentage string (`pos`) differs from the stored `this.last`, `this.last` is updated, and `this.input.style.setProperty('--slider-pos', pos)` is executed.

### Percentage Calculation Flow
1. `rangeFillPercent` receives `value`, `min`, and `max` as strings.
2. It determines the lower bound (`lo`) defaulting to 0 if `min` is empty, and the upper bound (`hi`) defaulting to 100 if `max` is empty.
3. It converts all inputs to numbers and checks for finiteness and valid range (`hi > lo`). If checks fail, it returns 0.
4. It calculates the percentage: `((v - lo) / (hi - lo)) * 100`, clamping the result between 0 and 100.

## Changing it
### Adjusting Percentage Calculation Logic
1. Modify the logic inside `rangeFillPercent` to change how `lo` or `hi` are determined (e.g., changing default values).
2. If changing defaults, ensure the calling context is aware of the new behavior.

## Contracts & pitfalls
- The directive relies on the input element having valid `min` and `max` attributes, or it will default to 0% if inputs are non-finite or invalid.
- The directive uses `ngAfterViewChecked`, meaning it runs after every view check; excessive or complex logic inside `update()` could impact performance.
- The calculation relies on `value`, `min`, and `max` being convertible to finite numbers.

## Configuration
No configuration.
