# EditorCameraBehaviour (`src/editor/viewport/scene-editor/editor-camera-behaviour.ts`)

This file implements the camera behavior for the editor viewport, managing transitions between free-flying movement and orbit control, while respecting 2D viewport constraints.

## Look here to
- How to switch the camera between fly and orbit modes using `setOrbitMode`.
- Where to adjust the logic for how mouse wheel input affects zooming in orbit versus fly modes (`wheel`).
- How to modify the pivot point when the camera moves while in orbit mode (`applyMovementVelocity`).
- How to control rotation input when `locked2D` is true or when in orbit mode (`applyRotationVelocity`).
- How to implement custom panning logic that affects the orbit focus point (`updatePanVelocity`).

## Not here
- The definition of the `Scene` object itself: defined in `omega-game-engine`.
- The specific implementation of `ViewportZoom`, `ViewportOrbit`, or `ViewportPan`: these are instantiated here but defined elsewhere.
- The definition of `CameraFlyBehaviour`: this class extends it.

## How it works
### Initialization and Setup
1. The `EditorCameraBehaviour` is constructed, initializing `ViewDepth`, `ViewportPan`, and `ViewportZoom` using a provided scene function.
2. If `setOrbitMode(true)` is called, the focus point is set to the camera's center using `this.orbit.focusFromCenter(this.parent, this.depth)`.
3. If `setOrbitMode(false)` is called, `this.orbit.resetZoom()` is called, and `this.initialize()` is executed.

### Handling Wheel Input
1. The `wheel` method checks `this._orbitMode` and `this.locked2D`.
2. If in orbit mode and not locked to 2D, `this.orbit.wheel(event)` is called.
3. Otherwise, `this.zoom.wheel(event, pixel)` is called.

### Update Scroll Velocity
1. `updateScrollVelocity` checks if the parent is a `Camera`.
2. If in orbit mode and not locked to 2D, `this.orbit.updateZoom(...)` is called.
3. Otherwise, `this.zoom.update(...)` is called.

### Applying Movement Velocity
1. `applyMovementVelocity` checks if orbit mode is active and not locked to 2D.
2. If true, it captures the position before and after the base movement (`super.applyMovementVelocity`).
3. If a change in position occurs, `this.orbit.shiftPivot(dx, dy, dz)` is called to update the orbit focus.

### Applying Rotation Velocity
1. `applyRotationVelocity` first checks if `this.locked2D` is true; if so, it returns immediately.
2. If in orbit mode and the parent is a `Camera`, it checks for specific mouse/keyboard conditions (`orbiting`).
3. If conditions are met, `this.orbit.updateRotation(...)` is called; otherwise, `super.applyRotationVelocity(...)` is called.

### Updating Pan Velocity
1. `updatePanVelocity` determines if panning is active based on `Mouse.mouseButtonDown[pan]` or specific combinations involving `locked2D` or orbit mode.
2. If panning is active, `this.pan.update(camera, Pointer.primary ?? Mouse.mousePosition)` is called.
3. If the camera position changes during the pan, `this.orbit.shiftPivot(dx, dy, dz)` is called to update the orbit focus.

## Changing it
### Changing 2D Behavior vs. Orbit Behavior
1. Modify the condition in `wheel` to change when `this.zoom.wheel` is called instead of `this.orbit.wheel`.
2. Adjust the logic in `applyMovementVelocity` to determine when `this.orbit.shiftPivot` is called based on the state of `this._orbitMode` and `this.locked2D`.
3. Update the panning condition in `updatePanVelocity` if the trigger for panning needs to change.

## Contracts & pitfalls
- The `EditorCameraBehaviour` relies on `this.parent` being an instance of `Camera` for most update methods to function correctly.
- In orbit mode, the focus point is established by `this.orbit.focusFromCenter` upon entering orbit or initialization.
- Panning logic in `updatePanVelocity` has complex conditions involving `locked2D`, `_orbitMode`, and `Keybord.keyDown[this.moveKeys.boost]` that must be respected if panning behavior is altered.
- The `wheel` method's behavior is strictly conditional: if `_orbitMode` is true AND `locked2D` is false, orbit zoom is used; otherwise, standard zoom is used.

## Configuration
No configuration.
