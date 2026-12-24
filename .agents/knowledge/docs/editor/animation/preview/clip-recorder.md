# ClipRecorder (`src/editor/animation/preview/clip-recorder.ts`)

This file implements the `ClipRecorder` class, which tracks changes made to scene entity properties by external tools (like gizmos or inspectors) by comparing current property values against previously recorded states.

## Look here to
- How to record changes made by a user interaction (gizmo/inspector) versus automated changes (clip movement).
- Where to find the logic for comparing floating-point numbers or arrays of values for equality (`same`).
- How to normalize rotational values when recording changes (`tidy`).
- How to initialize the recorder with a specific root entity.

## Not here
- The definition of what constitutes an animatable field on an entity (`AnimatableFields` in `../model/animatable-fields`).
- The structure of the target property being tracked (`TrackTarget` and `TrackBinding` from `omega-game-engine`).
- The specific data structures for recording edits (`ClipEdits` and `TrackTarget` in `../model/clip-edits`).

## How it works
### Recording manual changes
1. The `changes(entities: readonly SceneEntity[])` method iterates over all provided `entities`.
2. For each entity, it calls `this.read(entities)` to gather all current property values tracked by `AnimatableFields`.
3. It compares the current value (`value`) against the stored value (`known.value`) using `ClipRecorder.same()`.
4. If the entity is new or the value has changed (and the entity identity matches), a `RecordedChange` is pushed to the results.
5. Finally, `this.known` is updated to reflect the current state (`now`).

### Settling automated changes
1. The `settle(entities: readonly SceneEntity[])` method is called when changes are expected to be automated (e.g., by a clip).
2. It calls `this.read(entities)` to get all current property values.
3. It completely overwrites `this.known` with a new map derived from the current state, effectively discarding any previous manual change history.

### Reading entity properties
1. The private `read(entities: readonly SceneEntity[])` method iterates over all input entities.
2. For each entity, it calculates the path from `this.root` to the entity.
3. It uses `AnimatableFields.of(entity)` to find all fields that can be tracked.
4. For each field, it resolves the binding and reads the value; if the value is defined, it is returned as a potential change record.

### Normalizing rotation values
1. The private `tidy(target: TrackTarget, before: TrackValue, value: TrackValue)` method is called when a change is recorded.
2. It checks if the target is a rotation and if the new value is within $\pm 180$ degrees (indicating a direct inspector input).
3. If the condition is met, it uses `TrackSampler.nearestAngles` to adjust the value relative to the `before` state, ensuring continuity, before rounding the results.

## Changing it
### Adjusting floating-point comparison tolerance
1. Modify the `ClipRecorder.near(a: number, b: number)` method.
2. Change the tolerance factor $1e-5$ to a different value to alter the sensitivity of numerical comparisons.

### Changing rotation handling during recording
1. Modify the `ClipRecorder.same(target: TrackTarget, a: TrackValue, b: TrackValue)` method.
2. Alter the logic within the `TrackSampler.isRotation(target)` block to change how quaternion comparisons are performed.

## Contracts & pitfalls
- The `ClipRecorder` relies on `TrackBinding.pathTo(this.root, entity)` successfully returning a path for all entities passed to `changes` or `settle`.
- `ClipRecorder.same` assumes that if two values are arrays, they should be compared element-wise using `ClipRecorder.near`.
- `ClipRecorder.tidy` assumes that if the new value is within $\pm 180$ degrees for a rotation, it represents a direct user input that should be normalized relative to the previous state.
- The `known` map is overwritten entirely in `settle`, meaning any prior manual changes are lost when `settle` is called.

## Configuration
No configuration.
