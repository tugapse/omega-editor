# TerrainChunksTab (`src/editor/inspectors/terrain-inspector/components/chunks-tab/terrain-chunks-tab.ts`)

This component visualizes the terrain chunk grid, providing UI for adding, growing, deleting chunks, and applying biome brushes to existing chunks.

## Look here to
- How to trigger the addition or growth of a chunk when a 'free' cell is clicked?
- What logic determines the bounds (x0, x1, z0, z1) for rendering the chunk grid?
- Where is the biome color determined for a specific cell (cx, cz)?
- How to initiate the deletion confirmation flow for a chunk?
- How to update the `chunkTool.hover` state when hovering over a cell?

## Not here
- The definition of the chunk grid structure or its internal state management ([TerrainInspectorStateService](/editor/inspectors/terrain-inspector/components/chunks-tab/terrain-chunks-tab.md)).
- The implementation of the confirmation dialog itself ([app/services/confirmation.service.md](/app/services/confirmation.service.md)).
- The UI toggling mechanism ([editor/components/inpector-toggle-panel/inpector-toggle-panel.md](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md)).

## How it works
### Rendering the Grid Cells
1. The `cells` getter calculates the bounding box (x0 to x1, z0 to z1) based on all existing chunks in `this.state.terrain.grid`.
2. It identifies all free neighbors using `grid.freeNeighbours()`.
3. It iterates from z0 to z1 and x0 to x1, creating a `ChunkGridCell` for each coordinate.
4. The `state` of the cell is determined: 'chunk' if present in the grid, 'free' if it's a free neighbor, otherwise 'empty'.

### Handling Cell Interaction
1. If `cellClicked` is called and `this.state.biomeBrush` is set and the cell is a 'chunk', `this.state.paintChunkBiome` is called.
2. If the cell state is 'free', `this.state.addOrGrowChunk` is called.
3. If the cell is not 'chunk' or the grid count is 1 or less, the click is ignored.
4. If the cell is a 'chunk', `this.confirmation.confirm` is called. If confirmed (`ok` is true), `this.state.terrain.history.clear()` is executed, followed by `this.state.terrain.removeChunk(cell.cx, cell.cz)`.

## Changing it
### Modifying Chunk Addition/Growth Logic
1. Modify the condition within `cellClicked` that checks `if (cell.state === 'free')`.
2. Adjust the call to `this.state.addOrGrowChunk(cell.cx, cell.cz)` if different parameters are needed.
3. Ensure any necessary state updates are reflected in `TerrainInspectorStateService`.

### Changing Chunk Deletion Behavior
1. Modify the logic inside the `.subscribe((ok) => { ... })` block in `cellClicked`.
2. Change the call to `this.state.terrain.removeChunk(cell.cx, cell.cz)` if a different removal mechanism is required.
3. If history clearing is not desired, remove `this.state.terrain.history.clear()`.

## Contracts & pitfalls
- The `cells` getter relies on `this.state.terrain.grid.all()` returning all coordinates; if this is empty, it defaults to a single 'free' cell at (0, 0).
- The `cellBiomeColor` relies on `this.state.terrainBiomes` being populated correctly for the biome ID found in the chunk state.
- Chunk deletion requires clearing the terrain history via `this.state.terrain.history.clear()`.
- The `cellClicked` logic prioritizes biome brushing over chunk addition/growth.

## Configuration
No configuration.
