# TerrainErosionSection (`src/editor/terrain/inspector/components/erosion-section/terrain-erosion-section.ts`)

This component manages the user interface and state interaction for controlling hydraulic and thermal erosion rules within the terrain inspector.

## Look here to
- How to trigger the erosion process using `erodeNow()`?
- Where is the current erosion behaviour object (`this.erosion`) accessed or modified?
- How do I change a specific erosion parameter like 'strength' or 'seed'?
- How is the erosion toggled on or off for the terrain entity?
- How are the layer or biome inclusion lists controlled via `toggleErosionList`?
- What is the logic for formatting height values using `erosionHeightLabel`?

## Not here
- The definition of `ErosionRules` or `TerrainErosionBehaviour` (defined in `omega-game-engine`).
- The implementation of the erosion job itself ([editor/terrain/jobs/erosion-job.md](/editor/terrain/jobs/erosion-job.md)).
- The UI components used for toggling lists ([editor/inspectors/controls/chip-toggle-list/chip-toggle-list.md](/editor/inspectors/controls/chip-toggle-list/chip-toggle-list.md)) or range filling ([editor/shared/directives/range-fill.directive.md](/editor/shared/directives/range-fill.directive.md)).

## How it works
### Initializing Erosion State
1. The component is initialized by injecting `TerrainInspectorStateService`.
2. The component exposes `eroding` (a boolean) which checks if `this.state.job?.kind === 'erode'`.
3. The component exposes `erosion` (a `TerrainErosionBehaviour | undefined`) which reads `this.state.erosion`.

### Toggling Erosion Behaviour
1. `toggleErosion()` is called.
2. It checks if a parent entity exists on `this.state.terrain`.
3. If `this.erosion` exists, `entity.removeBehaviour(had)` is called.
4. If `this.erosion` does not exist, `entity.addBehaviour(new TerrainErosionBehaviour(this.state.terrain.gl))` is called.
5. `this.state.notifySceneUpdated()` is called regardless of the outcome.

### Setting Specific Erosion Parameters
1. `setErosion(key, e)` is called with a parameter key and an event.
2. It retrieves `this.erosion`.
3. If `this.erosion` exists and the parsed value `v` is finite, it updates `er.rules` by merging the new value into the existing rules for that `key`.

### Setting Erosion Band Values
1. `setErosionBand(key, end, e)` is called with a band type, an end index (0 or 1), and an event.
2. It retrieves `this.erosion`.
3. If `this.erosion` exists and the parsed value `v` is finite, it extracts the current pair from `er.rules[key]`.
4. It sets the value at the specified `end` index in the pair.
5. It enforces symmetry: if `pair[0] > pair[1]`, it sets the value at the opposite end to `v`.
6. It updates `er.rules` with the modified pair.

### Executing Erosion
1. `erodeNow()` is called.
2. It checks if `this.erosion` exists and if `this.state.busy` is false; otherwise, it returns.
3. It clones `er.rules` to create `rules`.
4. It retrieves the active mask via `this.state.activeMask()`.
5. It calls `terrain.beginStroke('heights')` and saves the history for all chunks.
6. It attempts to run the job: `await this.state.runJob('erode', new ErosionJob(terrain, rules, mask).steps())`.
7. In the `finally` block, if `ok` is true, `terrain.endStroke()` is called; otherwise, `terrain.cancelStroke()` is called.
8. Finally, `this.state.notifyHistoryChanged()` and `this.state.notifySceneEdited()` are called.

## Changing it
### Modifying Erosion Parameter Defaults
1. Update the logic within `setErosion` to handle new parameter keys.
2. Ensure the new key is valid against the expected types ('drops' | 'strength' | 'thermal' | 'talus' | 'fade' | 'seed').
3. If the parameter requires a default value, ensure the initial state setup (outside this component) provides it, as this component only updates existing rules.

### Implementing a New Erosion Band Type
1. Update the union type for `key` in `setErosionBand` to include the new band type.
2. Update the logic inside `setErosionBand` to correctly handle the structure of the new band type's rules array.
3. Update the UI template (`terrain-erosion-section.html`) to expose the new band type input.

### Changing Erosion Execution Behavior
1. Modify the condition check at the start of `erodeNow()` (e.g., checking `this.state.busy` or `this.erosion`).
2. If changing the job execution logic, ensure the `ErosionJob` constructor in `editor/terrain/jobs/erosion-job.ts` can handle the new input structure.
3. Update the `try...finally` block logic if stroke cancellation/completion needs different side effects.

## Contracts & pitfalls
- The `this.state.terrain.parent` must exist for `toggleErosion()` to succeed.
- `setErosion` assumes the input event target is an `HTMLInputElement` and that its value can be parsed as a finite number.
- `setErosionBand` enforces symmetry: setting one end of a band automatically sets the other end to the same value.
- `erodeNow()` relies on `this.state.activeMask()` providing a valid mask for the job execution.
- The `finally` block in `erodeNow()` correctly handles stroke completion or cancellation based on the job's success (`ok`).

## Configuration
No configuration.
