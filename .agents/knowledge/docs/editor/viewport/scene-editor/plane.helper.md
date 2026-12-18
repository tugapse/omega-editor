# PlaneHelper (`src/editor/viewport/scene-editor/plane.helper.ts`)

This file manages the geometry and rendering setup for a planar surface within the scene editor, generating buffers for both a solid mesh and a wireframe structure.

## Look here to
- How to modify the grid density (currently 3x3) of the plane geometry.
- How to change the rendering mode from solid triangles to wireframe lines.
- Where to adjust the vertex data used for rendering the plane.
- How to ensure the plane geometry is initialized correctly upon creation.

## Not here
- Shader program management: Handled by the `Shader` object passed into `drawSolid` and `drawLines`.
- WebGL context setup: The `WebGL2RenderingContext` must be provided during instantiation.

## How it works
### Initialization Flow
1. An instance of `PlaneHelper` is created, requiring a `WebGL2RenderingContext`.
2. The `init()` method runs, generating vertex data for a 3x3 grid.
3. Vertices are stored in `verts`, and indices for solid triangles (`indices`) and structural lines (`lineIndices`) are calculated.
4. `this.positionBuffer` is created and populated with `verts` data using `gl.STATIC_DRAW`.
5. `this.indexBuffer` (solid) and `this.lineIndexBuffer` (lines) are created and populated with their respective index arrays using `gl.STATIC_DRAW`.

### Drawing Solid Mesh Flow
1. `drawSolid(shader)` is called.
2. It verifies the `shader` has a valid program.
3. It retrieves the attribute location for `ShaderUniformsEnum.A_POSITION` from the shader program.
4. The `positionBuffer` is bound, and the vertex attribute pointer is configured for 3 floats.
5. The `indexBuffer` is bound, and `gl.drawElements` is called using `gl.TRIANGLES` with 54 elements.
6. The vertex attribute array is disabled.

### Drawing Wireframe Lines Flow
1. `drawLines(shader)` is called.
2. It verifies the `shader` has a valid program.
3. It retrieves the attribute location for `ShaderUniformsEnum.A_POSITION` from the shader program.
4. The `positionBuffer` is bound, and the vertex attribute pointer is configured for 3 floats.
5. The `lineIndexBuffer` is bound, and `gl.drawElements` is called using `gl.LINES` with 72 elements.
6. The vertex attribute array is disabled.

## Changing it
### Adjusting Grid Resolution
1. Modify the `divisions` variable inside the `init()` method to change the grid size (e.g., changing `3` to `5`).
2. Recalculate the `verts`, `indices`, and `lineIndices` arrays based on the new division count.
3. Re-run the buffer creation logic in `init()` to update `positionBuffer`, `indexBuffer`, and `lineIndexBuffer`.

### Changing Rendering Mode
1. To disable wireframe drawing, remove the call to `drawLines(shader)` from the rendering loop.
2. To change the number of elements drawn for the solid mesh, modify the count passed to `gl.drawElements` in `drawSolid` (currently 54).
3. To change the number of elements drawn for the lines, modify the count passed to `gl.drawElements` in `drawLines` (currently 72).

## Contracts & pitfalls
- The `PlaneHelper` relies on the provided `WebGL2RenderingContext` (`gl`) being valid and capable of creating buffers.
- The `drawSolid` and `drawLines` methods assume the `Shader` object passed in has a valid `_shaderProgram` property.
- The geometry is hardcoded to a 3x3 grid structure; changing this requires recalculating all index and vertex counts (54 for solid, 72 for lines).
- The plane is always initialized to be flat on the Z=0 plane.

## Configuration
No configuration.
