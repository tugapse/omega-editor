# EditorCameraBehaviour (`src/editor/viewport/scene-editor/editor-camera-behaviour.ts`)

This file implements the specific camera control logic for the editor viewport, overriding base camera behavior to handle 2D locking and custom panning/zooming interactions.

## Look here to
- How to enable or disable the 2D lock state for the editor camera?
- Where is the logic for mouse panning implemented in the editor context?
- How does the editor camera handle zoom input from the mouse wheel?
- What is the entry point for initializing the camera behavior with a scene?

## Not here
- The definition of `CameraFlyBehaviour` or its base methods.
- The implementation details of `ViewportZoom` or `ViewportPan` (see `../camera/viewport-zoom` and `../camera/viewport-pan`).
- The definition of `Scene` or `Transform` objects.

## How it works
### Initialization
1. The `EditorCameraBehaviour` is instantiated, receiving a function that returns the `Scene`.
2. Inside the constructor, `ViewDepth` is created using the provided scene function.
3. `ViewportPan` and `ViewportZoom` instances are created, both depending on the `ViewDepth`.

### Updating Zoom
1. `updateScrollVelocity` is called during the update cycle.
2. It checks if `this.parent` is an instance of `Camera`.
3. If true, `this.zoom.update` is called, passing the parent camera, elapsed time, and `this.scrollSpeed`.

### Applying Rotation
1. `applyRotationVelocity` is called during the update cycle.
2. It checks the `this.locked2D` flag. If true, it immediately returns, preventing rotation.
3. If not locked, it calls `super.applyRotationVelocity`.

### Updating Pan
1. `updatePanVelocity` is called during the update cycle.
2. It checks if the camera parent is an instance of `Camera`.
3. It checks if the required mouse button (`pan` or `look` if `locked2D` is true) is currently held down.
4. If the button is held and the parent is a `Camera`, `this.pan.update` is called using the camera and the primary pointer position.

## Changing it
### Modifying 2D Lock Behavior
1. Change the boolean value of `this.locked2D` in the instance.
2. If changing the default state, ensure the constructor logic correctly initializes `locked2D` based on context if necessary.

### Customizing Pan/Zoom Interaction
1. Modify the `updatePanVelocity` method to change the condition for when panning is active (e.g., changing `Mouse.mouseButtonDown[pan]`).
2. If changing how zoom is calculated, modify the `updateScrollVelocity` method or the logic within `this.zoom.update`.

## Contracts & pitfalls
- The behavior relies on `this.parent` being an instance of `Camera` for panning and zooming to function correctly.
- If `this.locked2D` is true, rotation is completely suppressed, regardless of input.
- Panning relies on `Pointer.primary` or `Mouse.mousePosition` being available when `updatePanVelocity` runs.

## Configuration
No configuration.
