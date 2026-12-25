# GraphPreviewRenderer (`src/editor/shader-graph/preview/graph-preview-renderer.ts`)

This class manages the rendering of a compiled shader graph onto a dedicated WebGL2 canvas, allowing for previewing the graph's output separate from the main scene rendering pipeline.

## Look here to
- How to change the shape geometry used for the preview render target.
- Where to modify the logic for compiling a `CompiledShaderGraph` into a renderable program.
- How to handle texture loading failures or track pending texture loads.
- What parameters control the camera view (yaw, pitch, distance) during drawing.
- How to implement a custom image loader for asset URIs.

## Not here
- The definition of the shader graph structure itself: `CompiledShaderGraph` is imported from `omega-game-engine`.
- The specific GLSL source code used for previewing: `previewVertex` and `previewFragment` are imported from `./graph-preview-source`.
- The mesh data structure: `previewMesh` and `PreviewShape` are imported from `./preview-meshes`.

## How it works
### Initialization and Setup
1. The `GraphPreviewRenderer` is initialized by providing an `HTMLCanvasElement`, a `PreviewImageLoader`, a `redraw` callback, and an optional `fixedSize`.
2. The constructor obtains a WebGL2 context, creates a white texture (`this.white`), and initializes the renderer's shape buffers using `this.buffers('sphere')`.

### Rendering a Graph
1. To render a graph, `setGraph(graph, key)` is called. This attempts to compile the graph's vertex and fragment shaders using `GraphPreviewRenderer.link`.
2. If compilation succeeds, a `PreviewSlot` is created, storing the `WebGLProgram` and texture unit mappings, and this slot is stored under the given `key`.
3. `select(key)` retrieves the active `PreviewSlot` based on the key.
4. The `draw(view)` method is called, which first ensures the canvas dimensions match the required size (using `fixedSize` if provided).
5. It sets the viewport, clears the canvas, and if a slot is active, it calculates the projection and view matrices based on the `view` parameters.
6. It uses `gl.useProgram(program)` and sets uniforms like `u_viewProj`, `u_cameraPosition`, and `u_time`.
7. `this.sendProperties()` is called to bind textures and set numeric uniforms based on the graph's properties and globals.
8. Finally, the shape geometry is drawn using `gl.drawElements`.

### Texture Loading Flow
1. When `texture(uri)` is called, it checks `this.textures` for existing states.
2. If the texture is not loaded, it is marked as `'loading'`, and `this.load(uri)` is initiated.
3. `this.load(uri)` attempts to fetch the resource using `BuiltinTextureUrls.of(uri)` or falls back to `this.loadImage(uri)`.
4. Upon successful loading, the texture is created, mipmaps are generated, and `this.redraw()` is called; otherwise, it is marked as `'failed'`.
5. `texturesLoaded()` waits for all promises in `this.pending` to resolve.

## Changing it
### Changing the default shape geometry
1. Modify the call to `this.buffers('sphere')` in the constructor to use a different `PreviewShape` identifier.
2. If a new shape is required, update the logic within the private `buffers(shape)` method to handle the new shape type, ensuring `previewMesh(shape)` returns the correct geometry data.

### Modifying shader compilation or linking
1. To change how shaders are linked, modify the static `GraphPreviewRenderer.link` method, potentially changing the error handling or the shader types used.
2. To change the shaders themselves, update the imports and usage of `previewVertex` and `previewFragment` from `./graph-preview-source`.

### Adjusting texture loading behavior
1. To change the fallback mechanism when `BuiltinTextureUrls.of(uri)` fails, modify the logic inside `this.load(uri)` to alter the fallback to `this.loadImage(uri)`.
2. To change what happens when a texture fails to load, modify the `.then()` block in `this.texture(uri)` to change the state set in `this.textures`.

## Contracts & pitfalls
- The renderer assumes that the `PreviewImageLoader` provided in the constructor can resolve all necessary `asset://` URIs.
- The `draw` method relies on `window.devicePixelRatio` being available on the global scope for correct scaling if `fixedSize` is null.
- The `setGraph` method requires the `key` to be unique if multiple graphs are managed, as subsequent calls overwrite previous slots for that key.
- The `destroy()` method must be called to release all WebGL resources (buffers, programs, textures) to prevent leaks.

## Configuration
No configuration.
