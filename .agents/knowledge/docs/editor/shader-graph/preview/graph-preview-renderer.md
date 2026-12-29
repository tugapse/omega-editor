# GraphPreviewRenderer (`src/editor/shader-graph/preview/graph-preview-renderer.ts`)

This class manages the rendering of a compiled shader graph onto a dedicated WebGL2 canvas, simulating the graph's visual output independent of the main scene.

## Look here to
- How to change the rendering surface size or handle canvas resizing in `GraphPreviewRenderer`?
- Where is the logic to compile a `CompiledShaderGraph` into a usable `WebGLProgram`?
- How do I register and manage multiple graphs simultaneously using `setGraph` and `select`?
- What are the requirements for the `PreviewImageLoader` when loading textures?
- How is the camera view (`PreviewView`) used to transform the rendering?
- How can I ensure all texture and cubemap loading is complete before proceeding?

## Not here
- The definition of a graph's structure or properties: found in `omega-game-engine`.
- The mesh geometry definitions for shapes: found in `./preview-meshes`.
- The source code for the preview shaders: found in `./graph-preview-source`.
- The specific implementation of `FileCubemap` loading: found in `omega-game-engine`.

## How it works
### Initializing the Renderer
1. The `GraphPreviewRenderer` is instantiated, acquiring a `WebGL2RenderingContext` from the provided `HTMLCanvasElement`.
2. A white texture (`this.white`) is created as a fallback texture.
3. The initial shape buffers are created by calling `this.buffers('sphere')`.

### Drawing a Graph Preview
1. The `draw(view: PreviewView)` method is called, first ensuring the canvas dimensions match the required size (`this.fixedSize` or calculated based on `devicePixelRatio`).
2. The viewport is set, and the canvas is cleared.
3. If `this.slot` is null, drawing is skipped.
4. The camera matrices (`proj` and `look`) are calculated using `mat4.perspective` and `mat4.lookAt` based on the input `view`.
5. The active program is set using `gl.useProgram(program)` from `this.slot`.
6. Uniforms (like `u_viewProj`, `u_cameraPosition`, `u_time`) are set using the calculated matrices and current time.
7. `this.sendProperties()` is called to upload texture and numerical uniform values based on the graph's defaults.
8. The shape geometry is bound, and `gl.drawElements` executes the rendering.

### Loading Textures and Cubemaps
1. To get a texture via `texture(uri)`, the renderer checks `this.textures`. If not found, it sets the state to `'loading'`, initiates `load(uri)`, and adds the resulting promise to `this.pending`. It returns `this.white` immediately.
2. `load(uri)` fetches the image via `imageBlob(uri)` (checking for built-in URLs first), creates an `ImageBitmap`, and uploads it to a new `WebGLTexture`.
3. To get a cubemap via `cubemap(uri)`, it checks `this.cubemaps`. If a version mismatch occurs, a new `FileCubemap` is instantiated, and its loading process is initiated, adding the resulting promise to `this.pending`.

## Changing it
### Changing the default shape rendered
1. Call `renderer.setShape(newShape)` with the desired `PreviewShape`.
2. The internal `this.shape` is updated, and the next call to `draw` will use the new geometry buffers.

### Modifying how graph properties are rendered
1. Modify the logic inside `sendProperties()` to handle a new property type (e.g., 'color_gradient').
2. Implement a corresponding helper method, perhaps `sendColors(at: WebGLUniformLocation, n: number[])`, if the new type requires custom uniform setting.

### Implementing automatic texture reloading on change
1. In `cubemap(uri)`, modify the version check logic to trigger a reload if a specific external state changes, rather than just checking the URI.
2. Ensure the `redraw()` callback is correctly invoked upon successful reload to update the canvas display.

## Contracts & pitfalls
- The renderer assumes that if `this.slot` is set, the graph's properties (`graph.properties`) and globals (`graph.globals`) contain valid uniform names matching the shader program's expected uniforms.
- Texture loading is asynchronous; calling `texturesLoaded()` must be awaited to guarantee all assets are ready before rendering a complete scene.
- When a cubemap is updated, the old texture remains active until the new one loads, as the renderer uses the existing texture reference (`known.cube.glTexture`) during the transition.
- The `setGraph` method automatically discards any previously loaded graph associated with the same key (`key`), deleting its associated `WebGLProgram`.

## Configuration
No configuration.
