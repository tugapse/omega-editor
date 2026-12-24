# GradientField (`src/editor/shader-graph/properties/gradient-field.ts`)

This component manages the visual and data representation of a gradient, allowing users to edit the positions and colors of gradient stops.

## Look here to
- How to modify the gradient stops when the user interacts with the ramp visualization.
- Where to change the logic for automatically adding a new gradient stop in the widest gap.
- How to implement custom setters for gradient stop position (`at`) or color (`hex`, `alpha`).
- What limits exist on the number of gradient stops (`GRADIENT_MAX_STOPS`).

## Not here
- The definition of a `GradientStop` or the calculation of CSS gradient strings: these are in `../model/gradient`.
- The internationalization strings used for labels: these are in `../shader-graph.i18n`.

## How it works
### Initializing and Reacting to Changes
1. The component receives required `values` (an array of numbers) via `input.required<readonly number[]>()`.
2. It computes the current gradient stops using `protected readonly stops = computed(() => gradientStops(this.values()));`.
3. It computes the resulting CSS string using `protected readonly css = computed(() => gradientCss(this.stops(), this.steps()));`.
4. The component emits changes via `readonly changed = output<number[]>()` whenever a stop is modified, added, or removed, using `gradientValues`.

### Adding a New Stop
1. The `protected add()` method checks if `stops.length >= GRADIENT_MAX_STOPS`.
2. It iterates through existing stops to find the largest gap (`widest`) between adjacent stops.
3. It calculates a new position (`at`) as the midpoint of the widest gap, or defaults based on the first stop if only one exists.
4. It calculates the color at that new position using `gradientAt(stops, at, this.steps())`.
5. It emits the new set of values via `this.changed.emit(...)`.

### Removing a Stop
1. The `protected remove(index: number)` method checks if `stops.length <= 1`.
2. If more than one stop exists, it filters the stops array to exclude the stop at `index`.
3. It emits the resulting values via `this.changed.emit(...)`.

### Updating a Specific Stop
1. The private `update(index: number, change: (stop: GradientStop) => GradientStop)` method is the core mutation handler.
2. It maps over the current stops, applying the `change` function only to the stop at `index`.
3. It emits the resulting values via `this.changed.emit(...)`.

## Changing it
### Changing the Maximum Number of Gradient Stops
1. Modify the constant `GRADIENT_MAX_STOPS` imported from `../model/gradient`.
2. If the limit needs to be dynamic, the component structure must change to accept this as an input.

### Modifying the Logic for Finding the Widest Gap
1. Adjust the loop and gap calculation within `protected add()` in `src/editor/shader-graph/properties/gradient-field.ts`.
2. Ensure the fallback logic for `stops.length === 1` remains correct for the desired behavior.

### Changing how Color is Parsed from Hex
1. Modify the `protected setHex` method in `src/editor/shader-graph/properties/gradient-field.ts`.
2. Ensure `hexToColor` is correctly used to convert the input hex string into the required `GradientStop['color']` format.

## Contracts & pitfalls
- The `values` input must always be provided (`input.required`).
- Mutation of stops must occur via `protected setAt`, `protected setHex`, `protected setAlpha`, or `protected add`/`remove` to correctly emit the `changed` output.
- The `update` method relies on the input `values` being the source of truth for the current state when calculating the new set of values to emit.
- The `protected add()` method will silently fail to add a stop if `stops.length >= GRADIENT_MAX_STOPS`.

## Configuration
No configuration.
