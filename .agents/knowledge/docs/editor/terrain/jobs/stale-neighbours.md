# StaleNeighbours (`src/editor/terrain/jobs/stale-neighbours.ts`)

This class manages the sequencing of terrain chunk rebuilds, ensuring that neighbors whose border normals depend on a changing chunk are updated one step at a time rather than all at once.

## Look here to
- How to mark a chunk as complete so its neighbors are queued for later update?
- Where is the list of chunks that still need to be changed tracked?
- How to iterate over the chunks that need their normals rebuilt sequentially?
- How to ensure a chunk is only marked stale if it isn't already pending a change?

## Not here
- The definition of `TerrainChunkData` or `TerrainGrid` itself ([omega-game-engine](/omega-game-engine.md)).
- The logic for actually rebuilding a chunk, only the triggering is handled here.

## How it works
### Processing a chunk completion
1. A chunk `c` is passed to `done(c)`.
2. `c` is removed from the `pending` set and `stale` set.
3. `c.heightVersion` is incremented.
4. The code iterates over the 9 surrounding coordinates (including self, though self is usually not relevant here).
5. For each neighbor `o` found via `this.grid.get()`, if `o` exists and is *not* in `this.pending`, `o` is added to the `stale` set.

### Flushing stale neighbours
1. The `flush()` generator is called.
2. All chunks currently in `this.stale` are copied into a `list`, and `this.stale` is cleared.
3. The code iterates through the `list`, incrementing `heightVersion` for each chunk.
4. It yields a progress value representing the fraction of stale chunks processed so far.

## Changing it
### Modifying neighbor detection logic
1. Change the loop bounds (`dz = -1` to `1`, `dx = -1` to `1`) within `done(c)` to alter the neighborhood checked when a chunk finishes.
2. If the logic for determining a neighbor `o` needs to change, modify the coordinate calculation within `done(c)`.
3. If the condition for adding a neighbor to `stale` needs refinement (e.g., checking for a different state than `!this.pending.has(o)`), update the conditional check in `done(c)`.

## Contracts & pitfalls
- The `done(c)` method assumes that if a chunk `c` is passed, it is currently in `this.pending` or `this.stale` (though it handles removal if it's in `stale`).
- The `flush()` method relies on the `stale` set being populated correctly by `done()` calls before it is called.
- The neighbor check in `done(c)` uses `(dx || dz) ? ... : null` which ensures that the center chunk itself is not added to `stale` if it's not pending, but the logic relies on `this.grid.get()` returning `null` for out-of-bounds access.

## Configuration
No configuration.
