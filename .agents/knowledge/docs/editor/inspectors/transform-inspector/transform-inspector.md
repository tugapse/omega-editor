# TransformInspector (`editor/inspectors/transform-inspector/transform-inspector.ts`)

This component displays and manages the Position, Rotation, and Scale properties of a `SceneEntity`'s transform, allowing modification via drag events or direct input editing.

## Look here to
- How to modify the transform properties when a user drags an axis handle?
- Where is the logic for resetting the entity's transform to default values?
- How to change the scale factor applied during drag operations?
- Where is the component initialized with a specific `SceneEntity`?
- How to handle user input when editing transform values directly in the inspector fields?

## Not here
- The definition of `SceneEntity` or `Transform`: these are imported from `omega-game-engine`.
- The implementation of drag handling: this is managed by `DragHandleDirective` ([editor/shared/directives/mouse-drag.directive.md]).
- The logic for animation preview: this is handled by `AnimationPreviewService` ([editor/animation/preview/animation-preview.service.md]).

## How it works
### Initializing the Inspector
1. The component receives a `SceneEntity` via the `@Input() entity`.
2. The `entity` setter sets `this.transform` to `value.transform` and calls `this.transform.setDirty(true)` and `this.transform.updateMatrices()`.

### Handling Drag Input
1. The `onSpanDrag` method is called when a drag handle is used.
2. It calculates the `amount` based on `$event.deltaX` multiplied by `this.valueScale`.
3. A `switch` statement determines the axis (X, Y, or Z) and calls `performAction` with the appropriate delta values.
4. `performAction` uses a `switch` on the `index` (0: Translate, 1: Rotate, 2: Scale) to call `this.transform.translate()`, `this.transform.rotate()`, or `this.transform.setLocalScale()`.
5. Finally, `this.transform.updateMatrices()` is called to apply the changes.

### Handling Value Input Changes
1. The `onValueChanged` method is triggered when an input field changes.
2. It attempts to parse the input value as a finite number. If not, it reverts the input to the currently displayed value.
3. If valid, it retrieves the current vector components via `vectorOf(row)`.
4. It updates the specific component (`axis`) in the vector array.
5. A `switch` on `row` calls the appropriate setter: `this.transform.setLocalPosition()`, `this.transform.setLocalRotation()`, or `this.transform.setLocalScale()`.
6. `this.transform.updateMatrices()` is called.

### Resetting Transform
1. `onReset` calls `ConfirmationService.confirm` ([app/services/confirmation.service.md]) to prompt the user.
2. If confirmed, it sets `this.transform.setLocalPosition(0, 0, 0)`, `this.transform.setLocalRotation(0, 0, 0)`, and `this.transform.setLocalScale(1, 1, 1)`.

## Changing it
### Changing the Drag Sensitivity
1. Modify the `private valueScale` property within `TransformInspector`.
2. If the scale factor needs to be dynamic, consider making it an `@Input()` and updating the logic in `onSpanDrag`.

### Modifying Transform Behavior on Input Change
1. Alter the `switch` statement inside `onValueChanged`.
2. If a new transform type is added, update the `TransformRow` enum (if applicable) and add a corresponding `case` block to call the correct setter on `this.transform`.

### Implementing a New Transform Operation
1. Add a new case to the `switch` statement in `performAction` (e.g., for a new operation index).
2. Implement the necessary logic within that case, ensuring `this.transform.updateMatrices()` is called afterward.

## Contracts & pitfalls
- The `transform` property must be initialized via the `entity` setter before any interaction methods (`onSpanDrag`, `onValueChanged`, `onReset`) are called.
- Input values in `onValueChanged` must be finite numbers; otherwise, the input field reverts to the current display value.
- The `transform` object relies on `updateMatrices()` being called after any modification to ensure the engine state is consistent.
- The `animated(row)` method relies on `AnimationPreviewService.animates` ([editor/animation/preview/animation-preview.service.md]) correctly identifying the property within the parent entity's transform.

## Configuration
No configuration.
