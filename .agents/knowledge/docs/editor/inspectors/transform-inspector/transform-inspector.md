# TransformInspector (`src/editor/inspectors/transform-inspector/transform-inspector.ts`)

This component displays and allows user manipulation of a `SceneEntity`'s transform properties (Position, Rotation, Scale) via drag events or direct field editing.

## Look here to
- How to modify the transform properties of a `SceneEntity` when it is bound to this inspector.
- Where to implement logic for changing the transform values when a user types into an input field.
- How to trigger a reset of the entity's transform to default values (0, 0, 0 or 1, 1, 1).
- Where to hook into the drag event handling to change transform values based on mouse movement.

## Not here
- The definition of `SceneEntity` or its `transform` property: defined in `omega-game-engine`.
- The implementation of drag handling logic: handled by `editor/shared/directives/mouse-drag.directive.ts`.
- The logic for displaying icons: handled by `app/components/icon/icon.ts`.
- The service responsible for showing confirmation dialogs: `app/services/confirmation.service.ts`.

## How it works
### Setting the Entity Transform
1. The component receives a `SceneEntity` via the `entity` input setter.
2. Inside the setter, `this.transform` is assigned `value.transform`.
3. `this.transform.setDirty(true)` and `this.transform.updateMatrices()` are called to mark and update the transform immediately.

### Handling Drag Input
1. The `onSpanDrag` method is called when a drag handle is used.
2. It calculates a scaled `amount` based on the drag event delta (`$event.deltaX * this.valueScale`).
3. A `switch` statement determines the axis (`side`: 0=X, 1=Y, 2=Z).
4. `performAction` is called, passing the index, and the appropriate delta values (e.g., for side 0, it calls `performAction(index, amount, 0, 0)`).
5. `performAction` executes the specific transform method (`translate`, `rotate`, or `setLocalScale`) on `this.transform` and calls `this.transform.updateMatrices()`.

### Handling Value Changes from Input Fields
1. The `onValueChanged` method is triggered by input field changes.
2. It attempts to parse the input value as a finite number; if not, it reverts the input to the formatted display value.
3. If valid, it retrieves the current vector components using `vectorOf(row)`.
4. The specific component (`axis`) in the vector is updated with the typed value.
5. A `switch` statement calls the appropriate setter on `this.transform` (`setLocalPosition`, `setLocalRotation`, or `setLocalScale`).
6. `this.transform.updateMatrices()` is called to finalize the change.

### Resetting Transform
1. `onReset` calls `this.confirmService.confirm(...)` to prompt the user.
2. If the user confirms, `this.transform` is explicitly set to local position (0, 0, 0), local rotation (0, 0, 0), and local scale (1, 1, 1).

## Changing it
### Modifying the Drag Sensitivity
1. Change the `valueScale` private field in `TransformInspector`.
2. This affects how much the transform changes per unit of drag movement in `onSpanDrag`.

### Changing the Transform Reset Defaults
1. Modify the hardcoded values within the `onReset` method: `this.transform.setLocalPosition(0, 0, 0);`, etc.
2. No other files need modification unless the desired default values are externalized.

## Contracts & pitfalls
- The `transform` property must be initialized via the `entity` input setter before any interaction methods (`onSpanDrag`, `onValueChanged`, `onReset`) are called.
- Input values in `onValueChanged` must be finite numbers; otherwise, the input field reverts to the formatted string, preventing NaN/Infinity from being set.
- Changes made via `onSpanDrag` and `onValueChanged` must be followed by `this.transform.updateMatrices()` to ensure the engine reflects the change.
- The `TransformRow` enum dictates which setter method (`setLocalPosition`, `setLocalRotation`, `setLocalScale`) is called in `onValueChanged`.

## Configuration
No configuration.
