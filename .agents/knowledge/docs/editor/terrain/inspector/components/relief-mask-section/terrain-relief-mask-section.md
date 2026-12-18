# TerrainReliefMaskSection (`src/editor/terrain/inspector/components/relief-mask-section/terrain-relief-mask-section.ts`)

This component renders the user interface section for controlling the relief mask brush settings within the terrain inspector.

## Look here to
- How to adjust the brush radius or strength using the `setBrush` method.
- Where to find the logic for setting the brush edge softness via `setEdge`.
- What the constraints are for the mask brush values (radius, strength, hardness).

## Not here
- The definition of the terrain inspector state: see [TerrainInspectorStateService](/src/editor/terrain/inspector/terrain-inspector.state.md).
- The definition of `MAX_MASK_RADIUS`: see [MAX_MASK_RADIUS](/src/editor/terrain/tools/terrain-edit.behaviour.ts).
- The implementation details of the range filling mechanism: see [RangeFillDirective](/src/editor/shared/directives/range-fill.directive.md).

## How it works
### Component Initialization
1. The component is instantiated, receiving `TerrainInspectorStateService` via the constructor.
2. It stores references to `tr` (from `../../terrain-labels`) and `MAX_MASK_RADIUS` (from `@editor/terrain/tools/terrain-edit.behaviour`).

### Setting Brush Value
1. `setBrush` is called with a key ("radius" or "strength") and an event.
2. The input value is parsed as a finite number `v`.
3. If `key` is "strength", the value is set to `v / 100`. Otherwise, it is rounded to the nearest integer.
4. `this.state.setMaskBrushValue` is called to update the state.

### Setting Edge Hardness
1. `setEdge` is called with an event.
2. The input value is parsed as a finite number `v`.
3. The hardness value is clamped to the range [0, 0.95] using `Math.min(Math.max(1 - v / 100, 0), 0.95)`.
4. `this.state.setMaskBrushValue` is called to update the state with the "hardness" key.

## Changing it
### Adjusting Brush Strength Scaling
1. Modify the division factor in `setBrush` if the strength scaling needs to change (e.g., from 100 to 50).
2. Ensure the input event handling remains robust for `HTMLInputElement`.
3. Verify that the corresponding state setter in `TerrainInspectorStateService` handles the new scaling factor correctly.

### Changing Edge Hardness Clamping
1. Modify the bounds check within `setEdge` (e.g., changing `0.95` or the calculation `1 - v / 100`).
2. Update documentation or tests to reflect the new acceptable range for hardness.
3. Ensure the change does not conflict with any constraints in `TerrainInspectorStateService`.

## Contracts & pitfalls
- The component relies on `TerrainInspectorStateService` to be the single source of truth for mask brush values.
- `setBrush` assumes the input event target is an `HTMLInputElement` and that its value can be parsed as a finite number.
- `setEdge` enforces a strict output range for hardness: [0, 0.95].
- The component uses `ChangeDetectionStrategy.Eager`, meaning state changes should be reflected immediately without relying solely on Angular's change detection cycle for UI updates.

## Configuration
No configuration.
