# PlaneHelper (`src/editor/behaviours/scene-editor/plane.helper.ts`)

This class manages the creation and rendering of a structured plane mesh, providing methods to draw both the solid surface and its internal grid lines using WebGL2.

## Look here to
- How to modify the grid resolution of the plane (currently 3x3).
- Where to find the WebGL buffers for the plane's vertices and indices.
- How to draw only the solid face of the plane using `drawSolid`.
- How to draw only the structural lines of the plane using `drawLines`.

## Not here
- Shader definitions or uniform enumeration: These are imported from `omega-game-engine` (`Shader`, `ShaderUniformsEnum`).
- The main scene rendering loop: This class only provides drawing functions that must be called by a higher-level renderer.

## How it works
### Initialization Flow
1. The `PlaneHelper` constructor receives a `WebGL2RenderingContext` (`gl`).
2. The `init()` method runs, calculating vertices (`verts`), solid quad indices (`indices`), and line indices (`lineIndices`) based on a fixed 3x3 grid structure.
3. `this.positionBuffer` is created and populated with `verts` data using `gl.STATIC_DRAW`.
4. `this.indexBuffer` is created and populated with `indices` data for solid triangles.
5. `this.lineIndexBuffer` is created and populated with `lineIndices` data for structural lines.

### Drawing Solid Surface Flow
1. `drawSolid(shader)` is called, requiring a valid `Shader` object.
2. It retrieves the attribute location for `ShaderUniformsEnum.A_POSITION` from the shader program.
3. The `positionBuffer` is bound, and vertex attributes are configured for 3 floats.
4. The `indexBuffer` is bound, and `gl.drawElements(gl.TRIANGLES, 54, ...)` is executed.
5. Vertex attributes are disabled.

### Drawing Internal Lines Flow
1. `drawLines(shader)` is called, requiring a valid `Shader` object.
2. It retrieves the attribute location for `ShaderUniformsEnum.A_POSITION` from the shader program.
3. The `positionBuffer` is bound, and vertex attributes are configured for 3 floats.
4. The `lineIndexBuffer` is bound, and `gl.drawElements(gl.LINES, 72, ...)` is executed.
5. Vertex attributes are disabled.

## Changing it
### Changing Plane Grid Resolution
1. Modify the `divisions` variable inside the `init()` method constructor logic.
2. Recalculate the expected number of elements (54 for solid, 72 for lines) if the change affects the hardcoded draw calls in `drawSolid` and `drawLines`.
3. Ensure the `verts`, `indices`, and `lineIndices` arrays are correctly populated for the new division count.

## Contracts & pitfalls
- The constructor requires a valid `WebGL2RenderingContext` (`gl`).
- `drawSolid` and `drawLines` rely on the provided `shader` object having a valid `_shaderProgram` property.
- The drawing functions assume the vertex attribute location for `ShaderUniformsEnum.A_POSITION` exists; failure to find it results in an early exit.
- The buffer data is set to `STATIC_DRAW`, implying the geometry is fixed and will not change during runtime.

## Configuration
No configuration.
