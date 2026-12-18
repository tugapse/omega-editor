# PropPreviewRenderer (`src/editor/props/creator/preview/prop-preview-renderer.ts`)

This file is responsible for rendering a baked prop mesh onto a WebGL2 canvas, handling lighting, texture mapping, and drawing a ground plane for preview purposes.

## Look here to
- How do I change the rendering mode (lit, ground, or debug UV/wire)?
- Where is the logic for calculating the camera view and projection matrix for the prop preview?
- How can I modify the ground plane rendering or its dimensions?
- What parameters control the visibility of the normal map or the alpha cutoff for leaf cards?
- How do I correctly pass the baked mesh data (`BakedMesh`) to the renderer?

## Not here
- The definition of the baked vertex format: found in [editor/props/format/prop-vertices.md](/editor/props/format/prop-vertices.md).
- The main application entry point or overall scene management: found in [main.md](/main.md).

## How it works
### Initialization Flow
1. The `PropPreviewRenderer` constructor initializes the WebGL2 context from the provided `HTMLCanvasElement`.
2. It compiles and links the hardcoded Vertex Shader (`VS`) and Fragment Shader (`FS`) into a `WebGLProgram`.
3. It sets up Vertex Array Objects (`vao`, `groundVao`) and Buffers (`vbo`, `ibo`, `groundVbo`) for the prop mesh and the ground plane.
4. It initializes texture objects (`texture`, `normalTexture`) and sets a default texture.

### Drawing a Frame Flow
1. The `draw(view: OrbitView)` method first ensures the canvas dimensions match the required rendering size, setting the viewport.
2. It calculates the camera position (`eye`) and projection matrix (`proj`) based on the input `view` (OrbitView).
3. It sets the uniform matrices (`uViewProj`) and texture bindings (Albedo on TEXTURE0, NormalMap on TEXTURE1).
4. It draws the ground plane first: sets `uMode` to 1, disables culling, enables blending, and draws the quad using `gl.drawArrays`.
5. If the mesh has indices (`this.indexCount > 0`), it draws the prop mesh: sets `uMode` to 0 (lit) or 2 (AO only) based on `this.aoOnly`, sets the `uCutoff`, and draws using `gl.drawElements`.

## Changing it
### Adjusting Lighting/Rendering Mode
1. Change the value passed to `gl.uniform1i(this.uMode, ...)` inside `draw()` to switch between lit (0), ground (1), or UV/wire debug (2).
2. If changing the ground rendering, modify the hardcoded vertex data in the constructor for `this.groundVbo`.

### Modifying Mesh Geometry
1. To use a new mesh, call `setMesh(mesh: BakedMesh, doubleSided: boolean)`.
2. Ensure the input `mesh` conforms to the structure defined in [editor/props/format/prop-vertices.md](/editor/props/format/prop-vertices.md).
3. If changing how back faces are rendered, adjust the `doubleSided` flag passed to `setMesh` and check the logic in `draw()` where `gl.disable(gl.CULL_FACE)` is conditionally called.

## Contracts & pitfalls
- The rendering relies on the input `BakedMesh` containing vertices and indices structured according to `VERTEX_LAYOUT` defined in [editor/props/format/prop-vertices.md](/editor/props/format/prop-vertices.md).
- The `draw` method assumes `window.devicePixelRatio` is available or defaults to 1.
- The ground plane is hardcoded to be a quad at y=0, spanning from -3 to 3 on X and Z.
- The `mapped` function in the Fragment Shader relies on screen derivatives (`dFdx`, `dFdy`) which are only meaningful when the mesh is rendered with depth testing enabled.

## Configuration
No configuration.
