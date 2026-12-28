# ParticleShapeTool (`src/editor/viewport/particles/particle-shape-tool.ts`)

This class manages the interactive tool for defining the shape of a particle system by allowing users to drag and manipulate shape handles in the editor viewport.

## Look here to
- How to initiate dragging a shape handle when clicking near it in the viewport.
- Where to find the logic that updates the particle system's shape based on mouse movement.
- How to ensure the tool cleans up its rendering context when interaction stops.
- What the `REACH` and `ICON` constants control regarding handle selection proximity.

## Not here
- The definition of the particle system behaviour itself: found in `ParticleSystemBehaviour`.
- The logic for calculating the 3D projection of points onto the 2D screen: handled by `TerrainOverlay`.
- The definition of the shape handles structure: found in `./particle-shape-handles.ts`.
- The core editor state management: handled by `EditorService`.

## How it works
### Initializing the Tool
1. The `ParticleShapeTool` is instantiated with a `WebGL2RenderingContext` and an `EditorService`.
2. A `TerrainOverlay` is created within the constructor to handle 3D-to-2D projection.
3. `setTarget` is called to link the tool to a specific `ParticleSystemBehaviour` entity.

### Updating the Viewport Interaction
1. `updateEditor` is called every frame.
2. It checks for mouse button down events (`down`, `pressed`) and ensures a target (`this.target`) and a valid rendering context (`ctx`) exist.
3. It calculates the screen positions of all shape handles using `ParticleShapeHandles.of(shape)` and projecting them via `this.overlay.project`.
4. It determines if a handle is under the mouse (`under`) based on `REACH` and checks if a drag has started (`pressed` and `at` is valid).
5. If a drag starts, `this.dragging` is set, and `this.grip` records the initial offset.
6. If dragging is active, the particle system's shape is updated by setting the size of the handle corresponding to `this.dragging` using `ParticleShapeHandles.sizeAt`.
7. The tool draws visual feedback (dots) for all handles, highlighting the one being dragged or the one under the mouse.
8. If the mouse button is released (`!down` and `this.dragging`), `this.dragging` is cleared, and `this.editor.sceneEdited.emit()` is called.

### Cleaning Up
1. The `rest` method is called when interaction ceases, setting `this.mouseClaimed` and `this.dragging` to null, and releasing the overlay context.
2. The `destroy` method cleans up the underlying `TerrainOverlay`.

## Changing it
### Modifying Handle Selection Distance
1. Change the `REACH` constant to adjust how close the mouse must be to a handle to select it.
2. Change the `ICON` constant to adjust the minimum distance required for a handle to be considered visible/selectable.

### Changing how the shape is updated during drag
1. Modify the line: `shape[this.dragging.size] = ParticleShapeHandles.sizeAt(this.dragging, shape, [mouse[0] + this.grip[0], mouse[1] + this.grip[1]], project);`
2. This requires understanding the expected input format for `ParticleShapeHandles.sizeAt` and how it modifies the underlying `shape` data structure.

## Contracts & pitfalls
- The tool relies on `this.target` being a valid `ParticleSystemBehaviour` instance for any interaction to occur.
- The `updateEditor` flow assumes `entity!.transform.modelMatrix` is a valid `mat4` for projection calculations.
- If dragging stops, `this.editor.sceneEdited.emit()` is called, which signals other parts of the editor to react to the change.
- The `dot` method uses `this.overlay.pixelScale` for line width, so changes to the overlay's scaling factor will affect the visual size of the feedback dots.

## Configuration
No configuration.
