# ShaderGraphThumbnails (`src/editor/shader-graph/files/shader-graph-thumbnails.service.ts`)

This service manages the process of generating and saving thumbnail images for compiled shader graphs within the asset system.

## Look here to
- How to trigger a thumbnail generation and save process for a specific graph?
- Where is the logic to ensure a graph's thumbnail is generated only once per session?
- How to force a refresh of the asset explorer after a thumbnail is saved?
- What is the flow for generating a thumbnail when no existing thumbnail is present?

## Not here
- The definition of a `CompiledShaderGraph` is in `omega-game-engine`.
- The actual image capturing mechanism is handled by `snapshotGraph` located in `../preview/graph-snapshot`.
- The API call to save the thumbnail is implemented in `AssetService` ([app/api/services/asset.service.md]).

## How it works
### Taking a thumbnail and saving it
1. Call `take(projectId, graphId, compiled, refresh)`: The `graphId` is added to the `tried` set.
2. The execution waits for the current `this.queue` to resolve, ensuring sequential processing.
3. `snapshotGraph` is called, using `this.files.blob(projectId, uri)` to handle URI resolution for the snapshot.
4. `this.api.saveThumbnail` is called via `firstValueFrom` to persist the picture.
5. If `refresh` is true, `this.explorer.refresh()` is called.
6. Errors during snapshot or saving are caught and logged as warnings.
7. The `this.queue` is updated to the promise returned by the execution block.

### Ensuring a thumbnail exists
1. Call `ensure(projectId, graph)`: Checks if `graph.id` is in `this.tried`; if so, it exits.
2. `graph.id` is added to `this.tried`.
3. `this.files.compiledOf(projectId, graph.path)` is called.
4. If `compiledOf` returns `found` (truthy), `this.take` is called with the compiled data.

## Changing it
### Modifying thumbnail saving behavior
1. Update the `take` method in `src/editor/shader-graph/files/shader-graph-thumbnails.service.ts`.
2. Adjust the logic within the `try` block of `take` to change how `this.api.saveThumbnail` is called or how `refresh` is handled.
3. Ensure any necessary changes to the asset saving contract are reflected in `AssetService` ([app/api/services/asset.service.md]).

## Contracts & pitfalls
- The `this.queue` ensures that thumbnail generation operations are processed one at a time; concurrent calls will queue up.
- `this.tried` prevents repeated thumbnail generation attempts for the same `graphId` within the current session.
- The `take` method logs a warning but does not throw if thumbnail generation fails, meaning the calling code must handle the possibility of missing thumbnails.
- The `ensure` method relies on `this.files.compiledOf` successfully resolving to determine if a thumbnail should be generated.

## Configuration
No configuration.
