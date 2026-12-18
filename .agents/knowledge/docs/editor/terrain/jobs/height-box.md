# HeightBox (`src/editor/terrain/jobs/height-box.ts`)

This class encapsulates height data sampled across a rectangular region (a "box") of global terrain vertices, optimized for batch processing over many vertices.

## Look here to
- How to read height data for a specific global region using `HeightBox.read`.
- How to implement the `copy` logic to transfer heights from a `TerrainChunkData` into the `HeightBox`.
- What the `Span` interface defines for overlapping vertex coordinates between a chunk and the box.
- How to determine the intersection area between a chunk and the target box using `overlap`.

## Not here
- The definition of `TerrainChunkData` or `TerrainGrid` (see `omega-game-engine`).
- The specific terrain resolution used during reading (read from `grid.settings.resolution`).

## How it works
### Reading the HeightBox
1. `HeightBox.read` is called with a `TerrainGrid` and global boundaries (`gi0`, `gj0`, `gi1`, `gj1`).
2. A new `HeightBox` instance is created, calculating its dimensions based on the input boundaries.
3. The method iterates over every chunk in `grid.all()`.
4. For each chunk, `box.copy(c, grid.settings.resolution)` is called to transfer relevant height data.

### Copying Data from a Chunk
1. The private `copy` method is invoked, first calling `overlap` to determine the intersection (`span`) between the chunk and the box.
2. If `span` is null, the copy operation exits for that chunk.
3. The method iterates over the overlapping rows (`gj`) and columns (`gi`) defined by `span`.
4. The height and presence (`has`) values are calculated and stored in the `this.heights` and `this.has` arrays using calculated offsets based on the box's starting coordinates (`this.gj0`, `this.gi0`) and the chunk's properties.

## Changing it
### Adjusting the sampling region
1. Modify the input parameters to `HeightBox.read` to change the global coordinates being sampled.
2. If the required dimensions change, update the constructor call within `HeightBox.read` to reflect the new width and height.

### Modifying how chunk data is transferred
1. Change the logic inside the private `copy` method to alter how `c.heights` are mapped to `this.heights`.
2. If the coordinate system mapping needs adjustment, modify the row and column offset calculations within the loops in `copy`.

## Contracts & pitfalls
- The `HeightBox` assumes that the provided `TerrainGrid` contains all necessary data for the specified global region.
- The `copy` method relies on `grid.settings.resolution` being consistent for all chunks being processed.
- The `overlap` method correctly handles boundary conditions, returning `null` if there is no intersection between the chunk and the box.

## Configuration
No configuration.
