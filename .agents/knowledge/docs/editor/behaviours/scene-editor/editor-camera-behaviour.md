# EditorCameraBehaviour (`editor/behaviours/scene-editor/editor-camera-behaviour.ts`)

This class extends `CameraFlyBehaviour` to customize camera rotation and panning behavior specifically for the scene editor, particularly handling 2D view constraints.

## Look here to
- How to force the camera to ignore rotation updates in 2D mode
- How to modify the panning behavior when the camera is locked to 2D
- Where to adjust the `moveSpeed` used during mouse panning
- How to implement custom logic when rotation velocity is applied

## Not here
- The definition of `CameraFlyBehaviour` or `Transform` is in `omega-game-engine`.
- The specific logic for mouse button mapping is controlled by `this.lookMouseButtons`.

## How it works
### Applying Rotation Velocity
1. `EditorCameraBehaviour` overrides `applyRotationVelocity`.
2. If `this.locked2D` is true, the method returns immediately, preventing rotation updates.
3. Otherwise, `super.applyRotationVelocity` is called to apply standard rotation velocity.

### Updating Pan Velocity
1. `EditorCameraBehaviour` overrides `updatePanVelocity`.
2. `super.updatePanVelocity` is called first.
3. If `this.locked2D` is true AND the look button does not match the pan button, the method returns.
4. If the look mouse button is currently pressed, `this._upVelocity` and `this._strafeVelocity` are updated based on `Mouse.mouseMovement` and `this.moveSpeed`.

## Changing it
### Disabling rotation in 2D view
1. Set `this.locked2D` to true on the instance.
2. This will cause `applyRotationVelocity` to return early, bypassing the super implementation.

### Modifying 2D panning sensitivity
1. Modify the calculation within `updatePanVelocity` where `this._upVelocity` and `this._strafeVelocity` are updated.
2. Adjust the multiplier applied to `Mouse.mouseMovement` or `this.moveSpeed` to change sensitivity.

## Contracts & pitfalls
- The `locked2D` property must be set correctly to enforce 2D constraints.
- The logic in `updatePanVelocity` relies on `this.lookMouseButtons.look === this.lookMouseButtons.pan` to determine if panning should occur when `locked2D` is true.
- The camera's behavior is dependent on the underlying `CameraFlyBehaviour` implementation from `omega-game-engine`.

## Configuration
No configuration.
