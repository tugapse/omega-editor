# LeafOutline (`src/editor/props/textures/leaf-outline.ts`)

This file defines the mathematical forms and reach calculations for various leaf outline shapes, determining how far a point is from the center of a leaf based on its shape parameters.

## Look here to
- determine the reach distance for a specific leaf form (`LeafForm`) given its position (`k`, `w`) and tooth depth.
- find the specific half-width calculation for a given leaf form (`pointed`, `heart`, `lobed`).
- understand how the `mapleReach` calculation iterates over defined lobes to find the minimum reach.
- check the constraints on the input parameters for the static `reach` method.

## Not here
- the definition of `LeafForm` itself, which is imported from [../prop-types](/editor/props/prop-types.md).
- the overall application entry point or execution flow, which is handled in [main.ts](/main.md).

## How it works
### Calculating leaf reach
1. Call `LeafOutline.reach(form, k, w, teeth)` with the desired leaf form and coordinates.
2. Check boundary conditions: if `k` is outside $[-1, 1]$, return `Infinity`.
3. If `form` is 'maple', delegate to `LeafOutline.mapleReach(k, w, teeth)`.
4. Otherwise, calculate `s = (k + 1) / 2`.
5. Calculate `half = LeafOutline.halfWidth(form, k, s) * LeafOutline.tooth(s * 9, teeth)`.
6. Check for a specific notch condition for 'heart' form; if met, return `Infinity`.
7. Return `a / half`, where `a = Math.abs(w)`.

### Calculating maple leaf reach
1. Initialize `best` to `Infinity`.
2. Iterate over each `lobe` in the predefined `MAPLE` array.
3. Calculate `along` distance using the lobe's orientation and input coordinates.
4. Calculate `t = along / lobe.length`. If `t` is outside $[0, 1]$, skip the lobe.
5. Calculate `across` distance.
6. Calculate `half` based on lobe properties and tooth depth.
7. If `half > 0`, update `best = Math.min(best, across / half)`.
8. Return `best`.

### Calculating half width
1. Call `LeafOutline.halfWidth(form, k, s)` based on the `form` type.
2. For 'pointed', use $\sin(\pi s^{0.75})^{1.3}$.
3. For 'heart', use a piecewise function based on $s < 0.26$.
4. For 'lobed', use a formula involving $\sqrt{1-k^2}$ and trigonometric functions of $s$.
5. For other forms, use $\sqrt{1-k^2} \times (1 - 0.35 \times \max(k, 0))$.

## Changing it
### Adjusting the `FORM_WIDTH` constants
1. Modify the `FORM_WIDTH` record in `src/editor/props/textures/leaf-outline.ts`.
2. Ensure the new values are consistent with the intended visual scale for the respective `LeafForm`.

### Modifying the maple leaf lobe structure
1. Edit the `MAPLE` array in `src/editor/props/textures/leaf-outline.ts` to change the angles or lengths of the lobes.
2. Recalculate `MAPLE_CENTRE` if the overall shape shift requires it.

## Contracts & pitfalls
- The input `k` must be within $[-1, 1]$ for a finite result; otherwise, `Infinity` is returned.
- The 'heart' form has a specific notch condition: if $s < 0.14$ and $a < 0.45 \times (1 - s / 0.14)$, the reach is `Infinity`.
- The `mapleReach` calculation relies on the predefined `MAPLE` array structure; changing this requires careful verification of the resulting shape.
- The `tooth` function applies a linear reduction based on the fractional part of `at`.

## Configuration
No configuration.
