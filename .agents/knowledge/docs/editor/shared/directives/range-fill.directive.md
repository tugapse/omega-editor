# RangeFillDirective (`src/editor/shared/directives/range-fill.directive.ts`)

This directive applies to native range input elements to dynamically set the CSS custom property `--slider-pos`, enabling custom track filling styles in environments lacking native progress pseudo-elements.

## Look here to
- How to make the `--slider-pos` CSS variable update for a range input?
- Where is the logic to calculate the percentage position for a range input?
- How to ensure the style updates even if value changes occur outside standard Angular change detection?
- What are the default values used if `min` or `max` are not provided for a range input?

## Not here
- General Angular component lifecycle management: handled by `@angular/core`.
- Repository-wide environment settings: detailed in [environment.md](/environment.md).

## How it works
### Applying the Directive
1. The directive is applied to an `<input type=range>` element via the selector `input[type=range]`.
2. The host binding `(input)` triggers the `update()` method whenever the input value changes.
3. `ngAfterViewChecked()` is called, which explicitly calls `update()` to ensure synchronization even if the host binding misses a change.
4. `update()` calls the static `RangeFillDirective.percent()` method to calculate the position.
5. If the calculated position string (`pos`) differs from the stored `this.last`, `this.last` is updated, and `this.input.style.setProperty('--slider-pos', pos)` sets the custom property on the host element.

### Calculating Percentage Position
1. `RangeFillDirective.percent()` is called with the input `value`, `min`, and `max`.
2. `min` defaults to 0 if empty; `max` defaults to 100 if empty.
3. The function converts all inputs to numbers.
4. It checks for finite numbers and ensures `hi > lo`; otherwise, it returns 0.
5. The position is calculated as `((v - lo) / (hi - lo)) * 100`, clamped between 0 and 100.

## Changing it
### Adjusting Percentage Calculation Logic
1. Modify the `RangeFillDirective.percent()` static method to change how `min`, `max`, or the final calculation is performed.
2. No other files must change as this is a self-contained utility function.

### Changing Update Triggering
1. Modify the host binding in the `@Directive` decorator to change which events trigger `update()`.
2. If changing the trigger, verify that `ngAfterViewChecked()` still provides necessary fallback coverage.

## Contracts & pitfalls
- The `update()` method relies on `this.last` to prevent redundant DOM writes; ensure this state is managed correctly if the directive is reused or re-instantiated.
- The static `percent` method assumes that if `min` or `max` are provided as strings, they can be successfully parsed into finite numbers; invalid string inputs will result in a 0% position.
- The directive relies on Angular's change detection cycle to eventually call `ngAfterViewChecked()`.

## Configuration
No configuration.
