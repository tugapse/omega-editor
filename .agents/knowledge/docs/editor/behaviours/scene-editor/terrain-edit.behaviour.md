# TerrainEditBehaviour (`src/editor/behaviours/scene-editor/terrain-edit.behaviour.ts`)

This file manages all interactive behaviors for editing terrain within the scene editor, including sculpting, painting, cave drawing, chunk placement, and ramp creation.

## Look here to
- How to change the brush size scaling behavior when using Ctrl + wheel while editing terrain.
- Where to modify the logic for adding a new chunk when the 'chunks' tool is active.
- How to implement a new terrain modification tool (e.g., a new sculpting mode).
- Where to hook into the terrain update loop to refresh vegetation or caves during editing.
- How to alter the visual representation of cave nodes or links in the viewport overlay.

## Not here
- The definition of terrain geometry or height calculation: handled by `TerrainBehaviour`.
- The core logic for loading terrain layer textures: handled by `syncTerrainLayerTextures` ([editor/scene/terrain-layer-textures.md](/editor/scene/terrain-layer-textures.md)).
- The overall state management of the editor, including tool selection: handled by `EditorService` ([editor/services/editor.service.md](/editor/services/editor.service.md)).
- Internationalization strings: managed by `scoped` ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Main Update Loop
1. `updateEditor(dt)` is called, which first calls `refreshTerrains()` to keep all terrain features updated while editing.
2. It checks if the current terrain has changed (`this.last !== s?.terrain`) and updates the internal state.
3. It performs raycasting using `Raycast.screenPointToRay` to get the origin and direction from the camera.
4. It determines the action based on `s.tool`:
    - If `s.tool === 'chunks'`, `chunkTool` is called to handle chunk placement or biome painting.
    - If `s.tool === 'cave'`, `caveTool` is called to handle cave node creation/editing based on mouse clicks.
    - If `s.tool === 'ramp'`, `rampTool` is called to track the start and end points for ramp creation.
    - If `s.tool === 'stamp'`, the brush is shown, and if the mouse is pressed, `s.terrain.stampAt` is called.
    - Otherwise, `brushTool` is called to handle continuous sculpting, painting, terracing, eroding, or planting.
5. Finally, `drawOverlay(s)` is called to render the visual feedback for the active tool.

### Chunk Tool Flow
1. `chunkTool` calculates `freeCells` around the terrain.
2. It performs a raycast (`freeCellOnRay`) against these cells to find the `hoverCell`.
3. If `s.chunks.paintBiome` is set, a click on the ground triggers biome painting and claims the mouse.
4. If not painting biome, a click on `hoverCell` triggers `s.chunks.add` and claims the mouse.

### Cave Tool Flow
1. `caveTool` checks if the mouse is being dragged (`this.dragNode !== null`). If so, it updates the node position.
2. If not dragging, and the mouse is pressed, it checks for node selection (`draftNodeAt`) or linkage (`otherNodeAt`).
3. If no selection/linkage, it executes the mode action: `addCaveNode` (default), `terrain.addPit`, or `terrain.removeCave`.

### Ramp Tool Flow
1. If the mouse is pressed (`down`), the first click sets `this.ramp.from`, and subsequent clicks update `this.ramp.to`.
2. When the mouse is released (`!down`), `rampTool` calls `s.terrain.rampAt` using the stored start and end points.

## Changing it
### Modifying Chunk Placement Logic
1. Modify `chunkTool` to change how `freeCells` are calculated or how `freeCellOnRay` is used.
2. If changing biome painting, update the logic inside `chunkTool` where `s.chunks.paintBiome` is checked.
3. Ensure `this.claimUntil` is updated correctly if the interaction duration needs adjustment.

### Changing Cave Node Interaction
1. Modify `caveTool` to alter the logic flow when `c.mode` is 'create' or 'edit'.
2. If changing how links are formed, adjust the logic within `otherNodeAt` or the calling sequence in `caveTool`.
3. If changing the visual feedback, modify `drawDraft` or the constants like `PICK`.

### Altering Brush Tool Behavior
1. Modify `brushTool` to add support for a new `TerrainTool` type.
2. Add a new `else if` block within `brushTool` to call the appropriate terrain method (e.g., `s.terrain.newToolAt(...)`).
3. Ensure the tool is correctly registered in `TerrainTool` and that `this.target` is set if needed for the new tool.

## Contracts & pitfalls
- The `TerrainEditBehaviour` assumes `EditorService` provides a valid `terrainTool` value and a valid `scene` object when editing is active.
- The `freeCells` function relies on `terrain.grid.heightAt` returning a defined value for edge calculations; undefined values result in a height of 0 for that cell.
- The `caveTool` relies on `TerrainEditBehaviour.caveSpace` correctly mapping world coordinates to terrain-local coordinates for raycasting against the draft.
- The overlay drawing functions (`drawRamp`, `drawDraft`, `drawCells`) depend on `this.overlay.project` successfully projecting 3D points to 2D screen coordinates; failure results in the element being omitted from the drawing.

## Configuration
No configuration.
