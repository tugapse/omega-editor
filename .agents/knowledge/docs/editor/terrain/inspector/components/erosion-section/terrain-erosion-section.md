# TerrainErosionSection (`src/editor/terrain/inspector/components/erosion-section/terrain-erosion-section.ts`)

This component manages the user interface and logic for configuring hydraulic and thermal erosion rules within the terrain inspector.

## Look here to
- How do I start or stop the erosion process using the "Erode now" feature?
- Where is the logic to update specific erosion parameters like 'drops' or 'strength'?
- How can I toggle which terrain layers or biomes are included in the erosion rules?
- What is the contract for `TerrainErosionBehaviour` when setting erosion parameters?
- How is the erosion height value formatted for display in the UI?

## Not here
- The definition of `ErosionRules` or `TerrainErosionBehaviour` is in `omega-game-engine`.
- The implementation of the erosion job itself is in the erosion job component ([editor/terrain/jobs/erosion-job.md](/editor/terrain/jobs/erosion-job.md)).
- The UI control for toggling lists is handled by the chip toggle list component ([editor/inspectors/controls/chip-toggle-list/chip-toggle-list.md](/editor/inspectors/controls/chip-toggle-list/chip-toggle-list.md)).
- The state management for the terrain inspector is handled by `TerrainInspectorStateService`.

## How it works
### Toggling Erosion State
1. Call `toggleErosion()`: Checks if `this.state.erosion` exists. If yes, calls `entity.removeBehaviour(had)` on the parent entity. If no, creates a new `TerrainErosionBehaviour` using `this.state.terrain.gl` and calls `entity.addBehaviour()`. Finally, calls `this.state.notifySceneUpdated()`.

### Setting Erosion Parameters
1. Call `setErosion(key, e)`: Retrieves the current erosion behaviour (`er`). Parses the input value `v`. If `er` exists and `v` is finite, updates the corresponding key in `er.rules`.
2. Call `setErosionBand(key, end, e)`: Retrieves `er`. Parses input `v`. If `er` exists and `v` is finite, it updates the specified end (`end`) of the band pair in `er.rules[key]`, and then enforces symmetry by setting the other end to the same value.

### Running Erosion Simulation
1. Call `erodeNow()`: Checks if `er` exists and `this.state.busy` is false. Clones `er.rules` to `rules`. Retrieves the active mask from `this.state.activeMask()`. Begins a stroke on the terrain (`terrain.beginStroke('heights')`) and saves the history for all chunks. It then attempts to run the job via `this.state.runJob('erode', new ErosionJob(terrain, rules, mask).steps())`. In the `finally` block, it ends the stroke (`terrain.endStroke()`) and calls `terrain.undo()` if the job failed (`!ok`). Finally, it notifies history and scene updates.
2. Call `cancel()`: Calls `this.state.cancelJob()` to stop any running job.

## Changing it
### Modifying Erosion Parameter Input Handling
1. Update `setErosion` to handle a new parameter key (e.g., 'wind').
2. Ensure the new key is added to the type union in the function signature: `key: 'drops' | 'strength' | 'thermal' | 'talus' | 'fade' | 'seed' | 'wind'`.
3. If the new parameter requires specific validation or transformation, implement that logic within `setErosion`.

### Implementing a New Erosion Band Type
1. Update the type union in `setErosionBand` to include the new band type (e.g., 'windForce').
2. Update the logic inside `setErosionBand` to correctly handle the new band type's structure within `er.rules`.

## Contracts & pitfalls
- `toggleErosion()` relies on `this.state.terrain.parent` existing to modify the entity.
- `setErosion` assumes the input event target is an `HTMLInputElement` and its value can be parsed as a finite number.
- `setErosionBand` enforces symmetry: setting one end of a band automatically sets the other end to the same value.
- `erodeNow()` must handle the `ok` flag correctly to ensure `terrain.undo()` is called if the job fails, guaranteeing a clean state.
- The `erosionHeightLabel` function treats any absolute height of 5000m or greater as 'any'.

## Configuration
No configuration.
