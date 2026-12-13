# TransformInspector (`src/editor/inspectors/transform-inspector/transform-inspector.ts`)

This component is responsible for providing a UI inspector panel that allows users to view and manipulate the position, rotation, and scale of a `SceneEntity`'s transform component via drag interactions and direct input fields.

## Look here to
- How to bind this inspector to a specific `SceneEntity` to modify its transform.
- Where to implement logic for dragging transform values (Position, Rotation, Scale).
- How to trigger the reset of an entity's transform to default values.
- Where the display values for transform axes are formatted.

## Not here
- The definition of `SceneEntity` or `Transform`: these are imported from `omega-game-engine`.
- The implementation details of the drag handling: managed by `DragHandleDirective` ([editor/directives/mouse-drag.directive.md]).
- The translation keys used for UI elements: managed by `scoped` from `i18n/i18n.ts`.

## How it works
### Initializing Transform State
1. The component receives a `SceneEntity` via the `entity` `@Input()`.
2. The setter for `entity` extracts the `value.transform` and assigns it to `this.transform`.
3. `this.transform.setDirty(true)` and `this.transform.updateMatrices()` are called immediately to reflect the entity's current state in the inspector.

### Handling Drag Input
1. When a drag event occurs, `onSpanDrag` is called with the side (0=X, 1=Y, 2=Z) and index.
2. `onSpanDrag` calculates the change amount using `this.valueScale` and calls `performAction`.
3. `performAction` uses the `index` to determine if the change affects translation (case 0), rotation (case 1), or scale (case 2) on `this.transform`.
4. After modification, `this.transform.updateMatrices()` is called to apply the changes to the engine state.

### Handling Manual Value Input
1. When a user changes an input field, `onValueChanged` is triggered.
2. The input value is parsed to a finite number; if not, the display value is restored.
3. Based on the `TransformRow` (Position, Rotation, or Scale), the corresponding setter (`setLocalPosition`, `setLocalRotation`, or `setLocalScale`) on `this.transform` is called.
4. `this.transform.updateMatrices()` is called to commit the change.

### Resetting Transform
1. `onReset` calls `this.confirmService.confirm` ([app/services/confirmation.service.md]) to prompt the user.
2. If confirmed, `this.transform` is explicitly set to local position (0,0,0), local rotation (0,0,0), and local scale (1,1,1).

## Changing it
### Modifying Drag Sensitivity
1. Change the `this.valueScale` private property in `TransformInspector`.
2. If the scale needs to be dynamic, consider moving it to an `@Input()` property.

### Changing Transform Update Logic
1. Modify the `performAction` method to call different setters on `this.transform` based on the `index` (0, 1, or 2).
2. Ensure `this.transform.updateMatrices()` is called after any modification in `performAction`.

### Changing Default Reset Values
1. Modify the hardcoded values in `onReset` (e.g., changing `(0, 0, 0)` to something else).
2. If the reset values should be configurable per entity, this component must be updated to accept a configuration object via an `@Input()`.

## Contracts & pitfalls
- The `entity` input must provide an object with a valid `transform` property of type `Transform`.
- Changes made via `onSpanDrag` or `onValueChanged` must result in `this.transform.updateMatrices()` being called to persist the state.
- The `transform` object relies on `omega-game-engine` methods (`setLocalPosition`, `updateMatrices`, etc.) behaving as expected.
- Input values in `onValueChanged` must be finite numbers; non-finite inputs are rejected and reverted to the displayed string value.

## Configuration
No configuration.
