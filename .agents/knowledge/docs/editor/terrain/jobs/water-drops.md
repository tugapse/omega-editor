# WaterDrops (`src/editor/terrain/jobs/water-drops.ts`)

This file implements the `WaterDrops` class, which simulates water erosion by running droplet simulations over a height box, modifying the heights in place.

## Look here to
- How to adjust the droplet simulation parameters like `reach` or `strength` in `DropArea`.
- Where the erosion kernel (`KERNEL`) is calculated and how its weights are derived from `EROSION.radius`.
- How to modify the simulation flow, specifically the step-by-step movement of a single drop within `WaterDrops.run`.
- Where the initial starting point of a drop is determined based on `area.hardness` and `random()`.

## Not here
- The definition of `HeightBox` structure or its internal accessors (e.g., `hs`, `has`, `W`, `H`).
- The definition of `EROSION` constants or the `TerrainBrush` utility functions.
- The logic for how individual height values are sampled at a point using `sample`.

## How it works
### Running water drops over a height box
1. The `WaterDrops.run` method iterates `drops` times, simulating one drop per iteration.
2. For each drop, a starting point $(px, pz)$ is found within the `area` using a randomized sampling loop (up to 8 tries), constrained by `area.hardness` and `TerrainBrush.falloff`. If no valid start is found, the drop is skipped.
3. The drop simulation loop runs for up to `E.steps` iterations. In each step, the current position $(px, pz)$ is sampled against the `HeightBox` to get height $h$ and gradients $gx, gz$.
4. The direction of travel $(dx, dz)$ is updated using inertia and the current gradient.
5. The next position $(nx, nz)$ is calculated. If this position is outside the `reach` or if sampling fails, the drop simulation breaks early.
6. The height difference $dh$ is calculated between the current and next sample points.
7. A decision is made: if sediment accumulation exceeds capacity or if $dh > 0$ (water flowing downhill), material is deposited/eroded based on `area.strength` and `KERNEL`.
8. If the drop is moving, the sediment is updated, and the drop's position is advanced to $(nx, nz)$.
9. The drop's speed and water volume are updated based on `E.gravity` and `E.evaporate` before the next step.

## Changing it
### Adjusting drop simulation parameters
1. Modify the `DropArea` interface fields (`reach`, `strength`, `hardness`) to change the simulation scope.
2. If the erosion kernel needs modification, adjust the calculation within the immediately invoked function expression defining `KERNEL` in `src/editor/terrain/jobs/water-drops.ts`.
3. To change the number of drops simulated, modify the `drops` argument passed to `WaterDrops.run`.

## Contracts & pitfalls
- The `HeightBox` passed to `WaterDrops.run` must be mutable, as heights are changed in place.
- The `random` function provided must be seeded or deterministic if batch processing requires reproducible results across multiple calls.
- The simulation relies on `EROSION.steps` for the maximum number of steps; this controls the maximum travel distance.
- The `KERNEL` calculation assumes `EROSION.radius` is positive; division by zero in the kernel calculation is prevented by the loop structure but relies on `EROSION.radius` being correctly set.

## Configuration
No configuration.
