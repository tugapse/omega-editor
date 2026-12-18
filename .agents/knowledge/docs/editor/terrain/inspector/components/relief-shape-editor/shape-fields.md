# ShapeFields (`src/editor/terrain/inspector/components/relief-shape-editor/shape-fields.ts`)

This file defines the structure and default parameter ranges for the various shape types used in terrain relief editing, including a utility for formatting these relative values into displayable strings.

## Look here to
- Define the default slider parameters (min, max, step) for a specific `ShapeKind` (e.g., `band` or `blob`).
- Change how a relative value is displayed based on its unit (`ShapeUnit`).
- Add a new `ShapeKind` and define its associated `ShapeField` array.
- Adjust the default scaling or precision used when formatting shape values.

## Not here
- The definition of `ShapeKind` itself: found in [editor/terrain/relief/layers/layer-types.md](/editor/terrain/relief/layers/layer-types.md).
- The logic for how these fields are applied to terrain layers: this file only defines the parameters.

## How it works
### Defining Shape Fields
1. The `SHAPE_FIELDS` constant maps each `ShapeKind` (e.g., `band`, `blob`) to an array of `ShapeField` objects.
2. The helper function `f` is used to construct a `ShapeField`, automatically generating a `labelKey` based on the provided field key.
3. Specific fields are instantiated using `f` with hardcoded ranges (e.g., `f('full', 'len', 0, 0.6)` for the `band` kind).

### Formatting Shape Values
1. The static method `ShapeFields.format` takes a `ShapeUnit`, a relative value `v`, and a size object `{ len: number; x: number; z: number }`.
2. A `switch` statement determines the output format based on `unit`:
    - `'len'`, `'x'`, `'z'`: Multiplies `v` by the corresponding size component and formats to 1 decimal place if the scaled value is less than 10, otherwise 0 decimal places, appending " m".
    - `'pct'`: Multiplies `v` by 100 and formats to 0 decimal places, appending "%".
    - `'deg'`: Formats `v` to 0 decimal places, appending "°".
    - `'n'`: Converts `v` directly to a string.

## Changing it
### Adjusting `band` shape parameters
1. Locate the `band` entry within the `SHAPE_FIELDS` constant.
2. Modify the arguments passed to the `f` helper for the desired field (e.g., changing `0.6` in `f('full', 'len', 0, 0.6)`).
3. If the label key needs to change, modify the field key passed to `f`, as the label key is derived from it.

### Implementing a new shape type
1. Define a new string literal for the shape type and add it to `ShapeKind` in [editor/terrain/relief/layers/layer-types.md](/editor/terrain/relief/layers/layer-types.md).
2. Add a new entry to the `SHAPE_FIELDS` record, mapping the new `ShapeKind` to an array of `ShapeField` objects constructed using `f`.

## Contracts & pitfalls
- The `ShapeField` structure relies on `ShapeUnit` being one of the defined constants from [editor/terrain/relief/layers/layer-types.md](/editor/terrain/relief/layers/layer-types.md).
- The `ShapeFields.format` method assumes that the `size` object passed to it will contain valid numeric values for `len`, `x`, and `z` corresponding to the `ShapeUnit`.
- The `labelKey` generation in `f` relies on replacing uppercase letters in the field key with `_` followed by lowercase letters.

## Configuration
No configuration.
