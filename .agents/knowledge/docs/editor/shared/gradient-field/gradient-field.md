# GradientField (`src/editor/shared/gradient-field/gradient-field.ts`)

This file implements the Angular component responsible for editing the positions and colors of gradient stops, displaying the resulting gradient ramp.

## Look here to
- How to programmatically add a new gradient stop in the widest gap.
- Where to modify the logic for removing an existing gradient stop.
- How to update the position (`at`) or color of a specific gradient stop.
- What determines the maximum number of gradient stops allowed (`GRADIENT_MAX_STOPS`).
- How to trigger a change event when gradient values are modified.

## Not here
- The definition of `GradientStop` or the calculation of gradient CSS strings: these are in `./gradient`.
- The mechanism for color conversion from hex to color object: this is in `../color-hex`.
- The internationalization setup: this is managed by `../../../i18n/i18n`.

## How it works
### Initializing GradientField
1. The component receives required `values` (an array of numbers representing stop positions) and optional `steps` (boolean) via inputs.
2. `protected readonly stops` computes the full list of `GradientStop` objects using `gradientStops(this.values())`.
3. `protected readonly css` computes the final CSS string representation using `gradientCss(this.stops(), this.steps())`.
4. `protected readonly full` checks if the number of stops meets or exceeds `GRADIENT_MAX_STOPS`.

### Updating a Stop Value
1. A user interaction triggers a call to `update(index, change)`, which applies the provided `change` function to the stop at `index`.
2. `update` then emits the new gradient values using `this.changed.emit(gradientValues(...))` based on the modified stops.

### Adding a New Stop
1. `add()` checks if `stops.length` is less than `GRADIENT_MAX_STOPS`.
2. It iterates through existing stops to find the largest gap (`widest`) between adjacent stops.
3. The new stop's position (`at`) is set to the midpoint of the widest gap, or defaults based on the first stop's position if only one stop exists.
4. `this.changed.emit()` is called with the new stop added, using `gradientAt` to determine its color.

### Removing a Stop
1. `remove(index)` checks if `stops.length` is greater than 1.
2. If valid, it filters out the stop at `index` and emits the resulting gradient values via `this.changed.emit()`.

## Changing it
### Changing the maximum number of stops
1. Modify the constant `GRADIENT_MAX_STOPS` imported from `./gradient`.
2. Verify that the `protected readonly full` computed property correctly reflects this change.

### Altering the logic for calculating the insertion point of a new stop
1. Modify the `add()` method in `GradientField`.
2. Adjust the logic within the loop that calculates `widest` and `at` to change how the midpoint is determined.
3. Ensure the fallback logic for `stops.length === 1` remains correct if the new gap calculation is altered.

## Contracts & pitfalls
- The `values` input must be provided for the component to function correctly.
- The `update` method relies on `gradientValues` (from `./gradient`) to correctly serialize the modified stops into the emitted array format.
- The `setAt` and `setAlpha` methods perform input validation (`Number.isFinite`) and will silently ignore non-finite inputs.
- The `add()` method will silently fail to add a stop if `stops.length >= GRADIENT_MAX_STOPS`.

## Configuration
No configuration.
