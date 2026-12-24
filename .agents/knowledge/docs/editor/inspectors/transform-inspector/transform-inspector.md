# TransformInspector (`src/editor/inspectors/transform-inspector/transform-inspector.ts`)

This component is responsible for displaying and allowing manipulation of a SceneEntity's transform properties (Position, Rotation, Scale) via drag events or direct field editing.

## Look here to
- How do I change the drag sensitivity when modifying transform properties?
- Where is the logic to reset an entity's transform to its default state?
- How can I modify the behavior when a user types an invalid number into a transform field?
- Which service handles the animation state checking for transform rows?
- How is the `SceneEntity` linked to this inspector component?

## Not here
- The definition of `SceneEntity` or `Transform`: found in `omega-game-engine`.
- The implementation of drag handling: found in [editor/shared/directives/mouse-drag.directive.ts](/editor/shared/directives/mouse-drag.directive.md).
- The logic for internationalization strings: found in [i18n/i18n.ts](/i18n/i18n.md).

## How it works
### Setting the Entity Transform
1. The component receives a `SceneEntity` via the `entity` input.
2. The `entity` setter extracts `value.transform` and assigns it to `this.transform`.
3. `this.transform.setDirty(true)` and `this.transform.updateMatrices()` are called to mark and update the transform immediately.

### Handling Drag Input
1. The `onSpanDrag` method receives drag data (`side`, `index`, `$event`).
2. It calculates the change amount using `$event.deltaX * this.valueScale`.
3. Based on the `side` (0, 1, or 2), it calls `performAction` with the appropriate axis delta.
4. `performAction` uses a switch on `index` (0: Translate, 1: Rotate, 2: Scale) to call the corresponding `this.transform` method (`translate`, `rotate`, or `setLocalScale`).
5. `this.transform.updateMatrices()` is called after the action.

### Handling Value Input Changes
1. The `onValueChanged` method captures user input from an HTML element.
2. It attempts to parse the input as a finite number. If not, it reverts the input value using `displayValue`.
3. If valid, it retrieves the current vector components using `vectorOf(row)`.
4. It updates the specific component in the vector array.
5. Based on the `row` type (Position, Rotation, Scale), it calls the corresponding setter on `this.transform` (`setLocalPosition`, `setLocalRotation`, or `setLocalScale`).
6. `this.transform.updateMatrices()` is called to reflect the change.

### Resetting Transform
1. `onReset` calls `this.confirmService.confirm` to prompt the user.
2. If confirmed, it sets the transform to default values: `setLocalPosition(0, 0, 0)`, `setLocalRotation(0, 0, 0)`, and `setLocalScale(1, 1, 1)`.

## Changing it
### Adjusting Drag Sensitivity
1. Modify the `valueScale` private field in `TransformInspector`.
2. Update the `onSpanDrag` method if the scaling logic needs to change beyond a simple multiplier.

### Implementing a Custom Transform Reset Behavior
1. Modify the `onReset` method to change the default values passed to `setLocalPosition`, `setLocalRotation`, or `setLocalScale`.
2. If the reset logic depends on a specific entity state, ensure the `confirmService` call is updated to reflect the new state requirements.

## Contracts & pitfalls
- The `transform` property must be initialized via the `entity` input setter before any drag or value change methods are called.
- Changes made via `onSpanDrag` or `onValueChanged` must be followed by `this.transform.updateMatrices()` to ensure the engine reflects the change.
- The `onValueChanged` method relies on `Number.isFinite(typed)` to prevent invalid state changes; inputs that fail this check are reverted to the current display value.
- The `animated` method relies on `this.animation.animates` correctly identifying the property path within the parent entity's transform.

## Configuration
No configuration.
