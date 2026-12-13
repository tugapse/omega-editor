# TerrainErosionSection (`src/editor/inspectors/terrain-inspector/components/erosion-section/terrain-erosion-section.ts`)

This component manages the UI and logic for configuring hydraulic and thermal erosion rules within the Terrain Inspector's Sculpt tab.

## Look here to
- How to enable or disable terrain erosion behaviour on a terrain entity.
- Where to set specific erosion parameters like 'drops' or 'strength'.
- How to modify the erosion rules for specific slope or height bands.
- How to toggle inclusion of layers or biomes in the erosion calculation.
- What triggers the actual terrain erosion calculation (`erodeNow`).

## Not here
- The definition of `ErosionRules` or `TerrainErosionBehaviour`: defined in `omega-game-engine`.
- The implementation of the erosion application logic: called via `er.apply()` within `erodeNow`.
- The state management for terrain: handled by `TerrainInspectorStateService` ([../../terrain-inspector.state.md](/src/editor/inspectors/terrain-inspector/components/terrain-inspector.state.md)).

## How it works
### Toggling Erosion Behaviour
1. Call `toggleErosion()`: Checks if the terrain entity has a parent.
2. If erosion is active (`had` is true), `entity.removeBehaviour(had)` is called.
3. If erosion is inactive, a new `TerrainErosionBehaviour` is created using `this.state.terrain.gl` and added via `entity.addBehaviour(...)`.
4. `this.state.notifySceneUpdated()` is called to reflect the change.

### Applying Erosion
1. Call `erodeNow()`: Checks if erosion is active and not currently processing (`this.eroding` is false).
2. Sets `this.eroding = true` and triggers change detection.
3. A 30ms `setTimeout` executes the erosion:
    a. `er.apply()` is called on the erosion behaviour.
    b. In the `finally` block, `this.eroding` is set back to false, and `this.state.notifyHistoryChanged()` is called.

## Changing it
### Modifying Erosion Parameter Input Handling
1. Update `setErosion(key, e)` logic if input validation or type casting needs adjustment.
2. Ensure the `key` passed matches one of the expected string literals: 'drops' | 'strength' | 'thermal' | 'talus' | 'fade' | 'seed'.

### Adjusting Banded Erosion Logic
1. Modify `setErosionBand(key, end, e)` to change how the pair values are updated.
2. Be aware that setting one end point (`end`) automatically sets the other point in the band (`pair[end === 0 ? 1 : 0] = v`).

### Changing Erosion Execution Timing
1. Modify the delay in `erodeNow()`: Change `setTimeout` from 30ms to a different duration if the asynchronous application needs different timing.

## Contracts & pitfalls
- `toggleErosion()` relies on `this.state.terrain.parent` existing to modify the entity.
- `setErosion` assumes the input element value can be successfully parsed into a finite number.
- `setErosionBand` enforces a constraint where if one band end is set, the other band end is automatically set to the same value if the first value is greater than the second.
- `erodeNow` uses a 30ms timeout and relies on `this.eroding` flag to prevent concurrent execution.

## Configuration
No configuration.
