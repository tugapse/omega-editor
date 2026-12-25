# SpriteShapeInspector (`src/editor/inspectors/sprite-shape-inspector/sprite-shape-inspector.ts`)

This component provides the UI interface for inspecting and editing the properties of a `SpriteShapeBehaviour`, specifically managing its points, fill, edge, and look settings.

## Look here to
- How do I enable or disable editing mode for a `SpriteShapeBehaviour`?
- Where is the logic to update the shape points when coordinates are changed via input fields?
- How is a change to the shape points recorded in the scene history?
- How do I set the `fillUri` or `edgeUri` using a `TextureChoice`?
- What triggers the `stopEditing()` method when the input `shape` prop changes?

## Not here
- The definition of `SpriteShapeBehaviour` or `Point2`: These are defined in `omega-game-engine`.
- The structure of the various setting fields: Defined in `./sprite-shape-fields`.
- The implementation of point manipulation helpers: Found in `./shape-points`.

## How it works
### Entering Editing Mode
1. The component receives a `shape` input, which sets the internal `target` via the `shape` setter.
2. If `this.target` is set, `toggleEditing()` is called, which checks if `this.editing` is true.
3. If not editing, `toggleEditing()` clears any active terrain or tile paint tools in `this.editor` and calls `this.editor.shapeEdit.next()` to initiate shape editing for the current `this.behaviour`.

### Modifying Shape Points
1. When `protected setCoordinate` is called, it uses `ShapePoints.setCoordinate` to calculate the new points array.
2. If the points change, `this.change` is called, which compares the old and new points.
3. If points differ, `this.behaviour.points` is updated, `this.behaviour.refresh()` is called, and `this.record` is invoked to log the change.

### Recording Shape Changes to History
1. `this.record` retrieves the parent's UUID from the behaviour.
2. It finds the actual shape entity in the scene using `this.editor.scene.getEntitieByUuid(uuid)`.
3. It updates the shape's points and calls `shape.refresh()`.
4. `this.history.record` is used to store the undo/redo actions, which rely on setting the points back to the `before` or `after` state.

## Changing it
### Changing the Shape Points Logic
1. Modify `protected setCoordinate` to change how coordinates are parsed or validated before calling `ShapePoints.setCoordinate`.
2. If the change affects history recording, update the label passed to `this.change` or `this.record`.
3. Ensure that `ShapePoints.setCoordinate` correctly handles the input event target type if input validation is added.

### Modifying Editing State Transitions
1. To change what happens when editing stops, modify `stopEditing()` to potentially call other services or update other editor states besides just calling `this.editor.shapeEdit.next(null)`.
2. If the logic for disabling other tools needs adjustment, modify the checks within `toggleEditing()` against `this.editor.terrainTool.value` and `this.editor.tilePaint.value`.

## Contracts & pitfalls
- The component relies on `this.target.behaviour` being correctly synchronized with the external `shape` input; if the input changes while editing, `stopEditing()` is called.
- `this.record` requires the shape's parent to have a `uuid` for history recording to function.
- The `change` method relies on `ShapeHandles.same` to prevent unnecessary history logging if the points array is logically identical.
- `this.record` emits `this.editor.onSceneUpdated` both before and after the history recording, which might cause redundant updates if not handled by subscribers.

## Configuration
No configuration.
