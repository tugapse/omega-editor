# TerrainChunksTab (`src/editor/terrain/inspector/components/chunks-tab/terrain-chunks-tab.ts`)

This component visualizes the terrain chunks in a grid format, allowing users to interact with chunk placement, growth, deletion, and biome painting.

## Look here to
- How to change the boundary expansion logic when calculating the `cells` grid.
- Where to modify the logic for adding or growing a chunk when `cellClicked` is called on a 'free' cell.
- How to implement a new action when a cell is clicked, such as initiating a chunk merge.
- Where to adjust the conditions for deleting a chunk using `confirmation.confirm`.
- How to change the biome painting behavior when `biomeBrush` is active in `cellClicked`.

## Not here
- The definition of a single cell structure: `ChunkGridCell` interface.
- The implementation details of the terrain state management: `TerrainInspectorStateService` ([../../terrain-inspector.state.md]).
- The UI element for toggling inspector panels: `InpectorTogglePanel` ([@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md]).
- The translation keys used for dialogs: `tr` function imported from `../../terrain-labels`.

## How it works
### Generating the Grid View
1. The `cells` getter calculates the bounding box by finding the minimum and maximum X and Z coordinates from all existing chunks in `this.state.terrain.grid`.
2. It determines the grid boundaries by expanding this bounding box by one unit in all directions ($\text{x}_0, \text{x}_1, \text{z}_0, \text{z}_1$).
3. It identifies all free neighbors using `grid.freeNeighbours()` and stores them in a `Set` for quick lookup.
4. It iterates from $\text{z}_0$ to $\text{z}_1$ (outer loop) and $\text{x}_0$ to $\text{x}_1$ (inner loop), creating a `ChunkGridCell` for each coordinate.
5. The cell state is determined: 'chunk' if present in `grid`, 'free' if in the free neighbor set, otherwise 'empty'.

### Handling Cell Interaction
1. When `cellClicked(cell)` is called, it first checks if `this.state.biomeBrush` is active and the cell is a 'chunk'; if so, it calls `this.state.paintChunkBiome(cell.cx, cell.cz)` and exits.
2. If not painting, it checks if `cell.state` is 'free'; if so, it calls `this.state.addOrGrowChunk(cell.cx, cell.cz)` and exits.
3. If the cell is not 'chunk' or if the total chunk count is $\le 1$, the function returns.
4. Otherwise (cell is a chunk and count $> 1$), it prompts the user via `this.confirmation.confirm` to delete the chunk.
5. If the user confirms deletion (`ok` is true), it clears the terrain history (`this.state.terrain.history.clear()`) and calls `this.state.terrain.removeChunk(cell.cx, cell.cz)`.

## Changing it
### Adjusting Grid Boundary Expansion
1. Modify the logic inside the `cells` getter to change how $\text{x}_0, \text{x}_1, \text{z}_0, \text{z}_1$ are calculated relative to `grid.all()`.
2. Ensure the fallback case (`if (!all.length)`) still provides a minimal grid structure.

### Modifying Chunk Addition/Growth
1. Locate the `cellClicked` method.
2. Change the condition `if (cell.state === 'free')` to trigger a different state change or action instead of calling `this.state.addOrGrowChunk(cell.cx, cell.cz)`.

## Contracts & pitfalls
- The `cells` getter assumes that if `grid.all()` is empty, returning a single default cell `[{ cx: 0, cz: 0, state: 'free' }]` is acceptable for rendering.
- The deletion flow relies on `this.state.terrain.history.clear()` being the correct action to revert state upon successful deletion.
- The biome brush logic in `cellClicked` requires `this.state.biomeBrush` to be correctly set before interaction.
- The deletion confirmation relies on the `ConfirmationService` ([app/services/confirmation.service.md]) returning a boolean `ok`.

## Configuration
No configuration.
