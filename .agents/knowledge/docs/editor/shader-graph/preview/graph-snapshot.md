# Graph Snapshot Generation (`editor/shader-graph/preview/graph-snapshot.ts`)

This file is responsible for rendering a compiled shader graph onto a 3D ball representation and outputting the result as a PNG Blob for use as an icon or preview image.

## Look here to
- How to change the default size of the generated graph snapshot?
- Where is the default camera angle (yaw/pitch/distance) for the preview set?
- How can I modify the process to handle texture loading errors during snapshot generation?
- What happens if `canvas.toBlob` fails to produce a Blob?

## Not here
- The definition of `CompiledShaderGraph`: This type is imported from `omega-game-engine`.
- The implementation details of rendering: Handled by `GraphPreviewRenderer` and `PreviewImageLoader` (from `./graph-preview-renderer`).

## How it works
### Generating a Graph Snapshot
1. A `canvas` element is created and sized according to `SNAPSHOT_SIZE`.
2. A `GraphPreviewRenderer` instance is initialized using the canvas, the `loadImage` function, and a no-op callback, with the specified size.
3. `renderer.setGraph(compiled)` is called; if it returns an error, an `Error` is thrown.
4. `renderer.draw(VIEW)` is called once to request textures.
5. `renderer.texturesLoaded()` is awaited, pausing execution until all necessary textures are ready.
6. `renderer.draw(VIEW)` is called a second time to perform the final rendering to the canvas.
7. The canvas content is converted to a PNG `Blob` using `canvas.toBlob`.
8. The `renderer.destroy()` method is called in a `finally` block to ensure cleanup regardless of success or failure.

## Changing it
### Adjusting Snapshot Size
1. Modify the `SNAPSHOT_SIZE` constant at the top of the file.
2. Ensure any consuming code that relies on this size is updated if the change affects downstream logic.

### Changing Default Camera View
1. Modify the `VIEW` constant object to change the `yaw`, `pitch`, or `distance` values.
2. This change affects the default perspective used when calling `renderer.draw(VIEW)` within `snapshotGraph`.

## Contracts & pitfalls
- The `snapshotGraph` function assumes that the environment supports WebGL2, otherwise an error will be thrown during rendering setup.
- The function relies on `renderer.texturesLoaded()` completing successfully; failure here will lead to an error being thrown.
- The drawing buffer is not retained after the draw call, meaning the second `renderer.draw(VIEW)` is essential for capturing the final state.
- If `canvas.toBlob` returns null, the function explicitly throws an error.

## Configuration
No configuration.
