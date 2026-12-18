# RuleWeights (`src/editor/terrain/jobs/rule-weights.ts`)

This file calculates the weight of erosion rules applied at a specific vertex by combining factors derived from height, slope, terrain layers, and biomes.

## Look here to
- How to calculate the erosion rule weight at a specific vertex coordinate.
- Modify how slope or height influences the final erosion weight.
- Implement logic for incorporating terrain layer contributions into the weight calculation.
- Change the fallbacks or scaling applied when biome weights are unavailable.

## Not here
- The definition of `ErosionGround` or `ErosionRules` objects.
- The geometry or structure of `HeightBox`.
- The specific implementation of `RuleWeights.smoothstep`.

## How it works
### Calculating vertex weight
1. The `RuleWeights.at` method is called with vertex data (`box`, `ground`, `r`, coordinates, `spacing`, `scratch`).
2. It checks if the vertex coordinates are within the bounds of the `HeightBox` and if height data exists at that point; otherwise, it returns 0.
3. It calculates the vertex normal components (`nx`, `ny`, `nz`) using height values from neighboring points in the `HeightBox`.
4. It computes the `slope` from the normal components and uses `RuleWeights.band` to determine the slope factor, and similarly uses `RuleWeights.band` to determine the height factor.
5. The initial weight `w` is the product of the slope and height factors. If `w <= 0`, it returns 0.
6. If `r.layers.length` is present and `ground.layerWeightsAt` exists, it calls `ground.layerWeightsAt` and multiplies `w` by the sum of layer weights, capped at 1.
7. If `r.biomes.length` is present and `ground.biomeWeightsAt` exists, it calls `ground.biomeWeightsAt` and multiplies `w` by the sum of biome weights, capped at 1.
8. The final calculated weight `w` is returned.

### Helper functions
1. `RuleWeights.band`: Calculates a factor by multiplying the result of `RuleWeights.smoothstep` based on the lower bound (`lo`) and the inverse result of `RuleWeights.smoothstep` based on the upper bound (`hi`).
2. `RuleWeights.smoothstep`: Implements a smooth interpolation function, returning 0 or 1 if the input `x` is outside the range `[a, b]`, or a cubic interpolation value otherwise.

## Changing it
### Adjusting slope influence on weight
1. Modify the calculation of `nx`, `ny`, or `nz` within `RuleWeights.at` to change how the normal is derived.
2. If changing the slope calculation, ensure the `Math.acos` and subsequent division by `Math.hypot` remain numerically stable.
3. If changing how the slope factor is applied, modify the call to `RuleWeights.band(slope, r.slope[0], r.slope[1], r.fade)`.

### Modifying layer weight integration
1. Change the logic inside the `if (r.layers.length && ground.layerWeightsAt)` block in `RuleWeights.at`.
2. Adjust how the sum `f` is calculated from `scratch.layers` or how the final multiplication `w *= Math.min(f, 1)` is performed.
3. Ensure that `ground.layerWeightsAt` is called with the correct coordinates (`x`, `z`) and the `scratch.layers` array.

## Contracts & pitfalls
- The function assumes that `HeightBox` provides valid height data (`hs`) for the queried vertex, or it defaults to the height of the queried vertex if neighbors are missing.
- The calculation of the vertex normal relies on the assumption that `spacing` is the correct distance between vertices.
- The layer and biome weight integrations rely on the existence and correct signature of `ground.layerWeightsAt` and `ground.biomeWeightsAt` on the `ErosionGround` object.
- The `band` function relies on `RuleWeights.smoothstep` behaving correctly for both its inputs.

## Configuration
No configuration.
