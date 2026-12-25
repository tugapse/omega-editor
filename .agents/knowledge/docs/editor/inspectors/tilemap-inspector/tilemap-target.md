# TilemapTarget (`editor/inspectors/tilemap-inspector/tilemap-target.ts`)

This class extends `BehaviourTarget` to specifically expose and manage the grid dimensions (width and height) of a `TilemapBehaviour` within the inspector interface.

## Look here to
- How to expose or modify the `gridWidth` or `gridHeight` properties in the inspector.
- Where the `TilemapBehaviour`'s grid dimensions are accessed or changed via the target.
- How setting grid dimensions affects the underlying grid structure and triggers a refresh.

## Not here
- The definition or implementation of `TilemapBehaviour` itself ([omega-game-engine]).
- The base implementation of `BehaviourTarget` ([../settings/behaviour-target]).

## How it works
### Accessing Grid Dimensions
1. `has(at: string)` checks if the property key `at` is one of the defined `GRID_KEYS` ('gridWidth' or 'gridHeight') or if the base `BehaviourTarget` has it.
2. `get(at: string)` checks `GRID_KEYS` to determine the side ('width' or 'height') and returns the corresponding value from `this.behaviour.grid`. If not a grid key, it falls back to `super.get(at)`.
3. `set(at: string, value: number | boolean | string)` checks `GRID_KEYS`.
    - If `at` is not a grid key, it calls `super.set(at, value)` and conditionally calls `this.behaviour.refresh()` if `at` is 'tileSize', 'columns', or 'rows'.
    - If `at` is a grid key, it sanitizes `value` to `n` (clamped between 1 and 512), resizes the grid using `grid.resize()`, calls `this.behaviour.refresh()`, and then calls `this.apply()`.

## Changing it
### Modifying Grid Dimension Setting Logic
1. Modify the clamping logic within `set(at: string, value: number | boolean | string)` to change the bounds (currently 1 to 512).
2. Ensure that the `grid.resize()` call correctly uses the appropriate dimension (width or height) based on the `side` derived from `GRID_KEYS`.
3. If the resize logic needs to interact with other systems, update the call to `this.behaviour.refresh()` or `this.apply()`.

## Contracts & pitfalls
- Setting 'gridWidth' or 'gridHeight' triggers `grid.resize()` and subsequently calls `this.behaviour.refresh()` and `this.apply()`, meaning changes are immediate and visible.
- Non-grid dimension changes (like 'tileSize', 'columns', 'rows') only trigger `this.behaviour.refresh()` if they match specific keys, otherwise, they rely on the base `BehaviourTarget` logic.
- The input `value` for grid dimensions is aggressively sanitized to be between 1 and 512, even if the input type is `string`.

## Configuration
No configuration.
