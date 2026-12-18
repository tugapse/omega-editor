# EarthSliding (`src/editor/terrain/jobs/earth-sliding.ts`)

This file implements the `EarthSliding` class, which simulates terrain erosion by moving height from steeper vertices to their lowest neighbors over several rounds.

## Look here to
- How to adjust the number of erosion rounds for `EarthSliding.steps`.
- Where to modify the maximum slope threshold (`talus`) used in the sliding calculation.
- How to change the spatial area (`region`) over which earth sliding is performed.
- How to alter the rate at which height is transferred during a single slide step.

## Not here
- The definition of `HeightBox`: this class is used as input/output for the height data structure ([./height-box.md](/src/editor/terrain/jobs/height-box.md)).
- The specific calculation of the maximum slope angle: this is derived from `talus` and `spacing` within `EarthSliding.steps`.

## How it works
### Earth Sliding Simulation Flow
1. The process starts by checking if `rounds` is positive; if not, the generator returns immediately.
2. It calculates `max`, the maximum allowed drop based on the `talus` angle and `spacing`.
3. It determines the iteration counts `RW` and `RH` based on the input `region`.
4. The outer loop iterates `r` from 0 up to `rounds - 1`.
5. Inside the round loop, a `flip` flag alternates direction (`r % 2 === 1`) to prevent directional bias.
6. Nested loops iterate over the rows (`jj`) and columns (`ii`) within the defined `region`.
7. For each active vertex `k` (where `has[k]` is true), it checks its four neighbors (N, S, E, W) to find the neighbor `low` that has the greatest height difference (`drop`) exceeding the `max` threshold.
8. If a downhill neighbor is found (`low >= 0`), the height transfer `move` is calculated as half of the excess drop (`(drop - max) * 0.5`).
9. The height is reduced at the current vertex (`hs[k] -= move`) and increased at the neighbor (`hs[low] += move`).
10. Periodically, after processing a set of rows determined by `rowsAStep`, the generator yields a progress value based on the current round and row index.

## Changing it
### Adjusting the Erosion Rate
1. Modify the constant `SLIDE_A_STEP` to change the batch size for yielding progress updates.
2. Adjust the logic within the `if (jj % rowsAStep === rowsAStep - 1)` block if different yielding criteria are needed.

### Changing the Slope Threshold
1. Modify the input `talus` parameter passed to `EarthSliding.steps`.
2. If the calculation of `max` needs to be changed, modify the line calculating `max` inside `EarthSliding.steps`.

## Contracts & pitfalls
- The input `box` must be a `HeightBox` instance, and its heights (`hs`) are modified in place.
- The `has` array must accurately reflect which vertices are active within the terrain grid.
- The calculation relies on `talus` being in degrees; the internal conversion uses `Math.PI / 180`.
- The height transfer is strictly half of the excess drop (`(drop - max) * 0.5`), meaning the transfer is never the full excess.

## Configuration
No configuration.
