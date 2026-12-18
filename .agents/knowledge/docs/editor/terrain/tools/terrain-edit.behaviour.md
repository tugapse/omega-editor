# TerrainEditBehaviour (`src/editor/terrain/tools/terrain-edit.behaviour.ts`)

This file manages the visual feedback and interaction logic for all terrain editing modes within the viewport, handling input, tool application, and overlay drawing.

## Look here to
- How to change the brush size dynamically when using the "mask" or "shape" tools via mouse wheel.
- Where to modify the logic for chunk placement, including switching between adding chunks and painting biomes.
- How to implement custom interactions for the "ramp" tool, such as changing its calculation or visual representation.
- What needs to change to alter the behavior when a terrain lock is active during editing.
- How to adjust the picking distance used when selecting nodes in the "cave" tool.
- Where to find the logic for applying terrain modifications like "terrace" or "erode" during continuous input.

## Not here
- The definition of terrain layers or shape structures: found in [editor/terrain/relief/layers/layer-types.md].
- The core service managing editor state: use [editor/core/editor.service.md].
- The mechanism for locking terrain during heavy jobs: see [editor/terrain/jobs/terrain-lock.md].
- The specific rendering implementation of the terrain mask: check [editor/terrain/relief/relief-mask.md].

## How it works
### Main Update Loop
1. `updateEditor(dt)` is called, which first calls `refreshTerrains()` to update terrain components across the scene.
2. It checks if the current terrain has changed from the last frame (`this.last`) and updates the brush display accordingly.
3. It checks if `TerrainLock.isBusy(s.terrain)` is true; if so, it stops interaction and returns.
4. Raycasting is performed using `Raycast.screenPointToRay` to get a world point `p`.
5. Based on `s.tool`, the appropriate handler is called:
    - If `s.tool === "chunks"`, `chunkTool` is executed.
    - If `s.tool === "cave"`, `caveTool` is executed.
    - If `s.tool === "ramp"`, `rampTool` is executed.
    - If `s.tool === "stamp"`, `s.terrain.stampAt` is called on press.
    - If `s.tool === "shape"`, `shapeTool` is executed.
    - If `s.tool === "mask"`, `s.mask.paint` is called if the mouse is down.
    - Otherwise, `brushTool` is executed for continuous sculpting/painting/etc.
6. Finally, `drawOverlay(s)` is called to render all active visual feedback.

### Continuous Brush Operation
1. `brushTool` is called when the mouse is held down (`down` is true).
2. If this is the first frame of the stroke, `this.stroking` is set to true, and `s.terrain.beginStroke` is called based on the tool type ("splat", "plants", or "heights").
3. If the mouse is down and a position `p` exists, the corresponding terrain modification function is called (`s.terrain.paintAt`, `s.terrain.terraceAt`, etc.).
4. If the mouse is released (`!down`), `this.stop(s.terrain)` is called to end the stroke and emit events.

### Chunk Placement Flow
1. `chunkTool` is called.
2. If `s.chunks.paintBiome` is set, a click on the ground triggers `s.chunks.paintBiome(cx, cz)` and claims the mouse.
3. Otherwise, `FreeCells.of(terrain)` generates the cells, and `FreeCells.onRay` determines `this.hoverCell` based on the raycast intersection relative to the ground hit point.
4. If the mouse is pressed and `this.hoverCell` exists, `s.chunks.add` is called, and the mouse is claimed.

### Cave Tool Flow
1. `caveTool` is called.
2. If the mouse is being dragged (`this.dragNode !== null`), the node coordinates in the draft are updated based on the mouse position `p`.
3. If the mouse is pressed (`pressed` is true) and not dragging:
    - If `drawing` (create/edit mode), it checks for node hits (`draftNodeAt`) or links to other caves (`otherNodeAt`).
    - If in "pit" mode, `terrain.addPit` is called.
    - If in "fill" mode, `terrain.removeCave` is called if a cave exists at `p`.
    - Otherwise, a new node is added via `CaveDrafts.addNode`.

## Changing it
### Adjusting Brush Size Limits for Mask/Shape Tools
1. Modify `MAX_MASK_RADIUS` if the maximum radius for mask operations needs to change.
2. Adjust the logic inside `onWheel` to change how the radius is clamped between `BRUSH_SIZE_RANGE[0]` and `MAX_MASK_RADIUS` for the "mask" tool.
3. Ensure `s.mask.brush()` is called correctly to retrieve the current brush settings before modification.

### Modifying Chunk Placement Logic
1. To change the default behavior from adding chunks to painting biomes, modify the condition checking `s.chunks.paintBiome` inside `chunkTool`.
2. If changing the biome painting mechanism, ensure the `s.chunks.paintBiome` callback signature is respected when calling it.
3. If changing the chunk addition mechanism, modify how `FreeCells.onRay` is used or how `this.hoverCell` is determined.

### Changing Cave Tool Interaction Modes
1. To alter the behavior when a node is selected or linked, modify the logic inside `caveTool` when `drawing` is true.
2. To change the pit depth behavior, modify how `c.pitDepth` is used in `terrain.addPit` within the "pit" mode block.
3. To change the node creation trigger, modify the condition that calls `CaveDrafts.addNode` in `caveTool`.

## Contracts & pitfalls
- The `TerrainEditBehaviour` relies on `EditorService` providing a valid `terrainTool` value and a valid `terrain` object for all operations.
- The "ramp" tool relies on the raycast providing two distinct points (`p`) to calculate the slope; if the distance is less than 1 unit, the operation is skipped.
- The "shape" tool relies on `TerrainGizmoSpace` correctly calculating local UV coordinates (`[u, v]`) from world coordinates (`p`) for painting and handle dragging.
- The "cave" tool uses `PICK` (14) as the distance threshold for node selection via `draftNodeAt` and `otherNodeAt`.
- The `updateEditor` function assumes that if `TerrainLock.isBusy(s.terrain)` is true, the tool should immediately stop interaction.

## Configuration
No configuration.
