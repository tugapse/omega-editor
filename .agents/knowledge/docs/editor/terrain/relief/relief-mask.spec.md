# ReliefMaskSpec (`src/editor/terrain/relief/relief-mask.spec.ts`)

This file contains unit tests for the `ReliefMask` class, verifying its painting, falloff, boundary handling, and state management against a `TerrainGrid`.

## Look here to
- verify the initial state of a new `ReliefMask` instance
- test the `ReliefMask.falloff` calculation for different distances
- confirm that painting operations correctly affect cell and vertex weights in the `TerrainGrid`
- check how `ReliefMask` handles shared borders between adjacent chunks
- validate the behavior of `invert()` and `clear()` methods on the mask
- understand how `fit()` affects the mask's state and dimensions

## Not here
- The implementation details of `ReliefMask` itself (see [editor/terrain/relief/relief-mask.md](/editor/terrain/relief/relief-mask.md)).
- The definition or structure of `TerrainGrid` (see `omega-game-engine`).

## How it works
### Testing initial state
1. Call `grid()` to create a sample `TerrainGrid`.
2. Instantiate `ReliefMask(16)`.
3. Assert that `m.isPainted()` is false and that `m.at()` and `m.atVertex()` return 0 for specified grid locations.

### Testing falloff calculation
1. Call `ReliefMask.falloff(distance, center, hardness)` with various inputs.
2. Assert the returned value matches expected values (e.g., 1 for hard core, 0 for edge, or a specific value for intermediate points).

### Testing painting behavior
1. Create a `TerrainGrid` and instantiate `ReliefMask(16)`.
2. Loop 20 times, calling `m.paint(g, 16, 16, brush, 0.1)` to apply paint.
3. Assert that the center point `m.at(g, 16, 16)` is significantly greater than 0.99.
4. Assert that points outside the expected radius (e.g., `m.at(g, 16, 16 + 12)`) remain 0.
5. Assert that `m.isPainted()` becomes true.
6. Assert that the second chunk ('1,0') is not present in `m.chunks`.

### Testing border vertex sharing
1. Create a `TerrainGrid` and instantiate `ReliefMask(16)`.
2. Call `m.paint(g, 32, 16, brush, 0.05)`.
3. Retrieve vertex weights at the right edge of chunk 0 and the left edge of chunk 1.
4. Assert that both weights are greater than 0 and are approximately equal.

### Testing erase, invert, and clear
1. Paint the mask using `m.paint()` repeatedly.
2. Paint the mask again using `m.paint(..., true)` to erase.
3. Assert that the center point weight is less than 0.01.
4. Call `m.invert()`.
5. Assert that a previously unpainted area now has a weight of 1.
6. Paint the inverted mask using `m.paint(..., true)` and assert the weight remains low.
7. Call `m.clear()`.
8. Assert that `m.inverted` is false and `m.isPainted()` is false.

### Testing resolution change
1. Paint the mask using `m.paint()`.
2. Call `m.fit(16)` and assert `m.isPainted()` is true.
3. Change `m.side = 5`.
4. Call `m.fit(16)` again and assert `m.side` is 17 and `m.isPainted()` is false.

## Changing it
### Modifying the brush falloff curve
1. Locate `ReliefMask.falloff` logic (in `relief-mask.ts`).
2. Adjust the mathematical formula used to calculate the falloff value based on distance and hardness.
3. Update the corresponding test case in this file to reflect the new expected output for `ReliefMask.falloff`.

### Changing the default grid parameters
1. Modify the `grid()` helper function in this file.
2. Change the arguments passed to `new TerrainGrid({...})` (e.g., `resolution`, `size`, `heightRange`).
3. Update the test assertions in the relevant `it` blocks if the new grid configuration affects expected outcomes.

## Contracts & pitfalls
- The `ReliefMask` relies on the `TerrainGrid` structure provided by `omega-game-engine` for coordinate mapping.
- When painting, the shared border vertex weights must be nearly identical across adjacent chunks for seamless blending.
- Calling `m.fit(resolution)` when the mask is painted will reset `m.isPainted()` to false if the new dimensions do not accommodate the previous paint state.
- Painting an inverted mask (`m.paint(..., true)`) still registers as an active state for future operations, but the value itself is inverted.

## Configuration
No configuration.
