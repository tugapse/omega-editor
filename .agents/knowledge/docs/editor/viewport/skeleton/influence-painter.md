# InfluencePainter (`src/editor/viewport/skeleton/influence-painter.ts`)

This class is responsible for rendering visual indicators on character meshes to show which bone influences a specific point on the mesh, using custom shaders and depth testing over the scene.

## Look here to
- How do I trigger the drawing of bone influence indicators for a specific bone and skeleton?
- Where is the logic to rebuild the WebGL program if it hasn't been compiled yet?
- How can I ensure the correct depth and blending states are active during the drawing pass?
- What data structures hold the relationship between a mesh and its bone influence?

## Not here
- The definition of a bone influence or joint influence: found in `./bone-influence`.
- The shader source code: found in `./influence-shader`.
- The main camera object: referenced from `Camera.mainCamera`.

## How it works
### Drawing the influence visualization
1. Check if `skeleton` and `bone` are provided and if the `bone` is present in the `skeleton`. If not, return early.
2. If `this.program` is undefined, call `this.build()` to compile and link the necessary shaders and create the VAO. If compilation fails, return.
3. Call `this.look(skeleton, bone)` to update the internal state (`this.skeleton`, `this.bone`, and `this.influences`).
4. Set up the rendering context: retrieve camera matrices, enable blending, disable culling, enable depth testing, and set depth function to `LEQUAL` and depth mask to `false`.
5. Set polygon offset for surface coloring.
6. Calculate the `viewProjection` matrix using `camera.projectionMatrix` and `camera.viewMatrix`.
7. Bind the program and VAO.
8. Iterate over `this.influences`, calling `this.mesh()` for each `(skin, influence)` pair.
9. Disable polygon offset, unbind VAO and texture.
10. Restore original depth function, depth mask, and blending state.

### Updating bone influence data
1. `this.look()` checks if the provided `skeleton` and `bone` match the current internal state.
2. If they differ, it updates `this.skeleton` and `this.bone`.
3. It rebuilds `this.influences` by mapping every skin in the `skeleton` to a new `BoneInfluence` calculated using `BoneInfluence.of(skeleton, skin, bone)`.

### Rendering a single mesh influence
1. `this.mesh()` extracts necessary data (shader, jointTexture, mesh data, buffers) from the `skin`. It returns early if required textures or data are missing, or if the parent entity is inactive.
2. It sets up vertex attributes for position, joints (using `gl.vertexAttribIPointer`), weights, and indices.
3. It binds the `jointTexture` to texture unit 0.
4. It sets uniforms for the parent's world matrix, the `own` influence flag, and the `carried` influence value.
5. It draws the elements using `gl.drawElements`, respecting whether indices are 16-bit or 32-bit.

## Changing it
### Modifying the rendering pipeline state
1. Modify the sequence of calls within `draw()` to change the depth testing behavior (e.g., changing `gl.depthFunc(gl.LEQUAL)` to something else).
2. Ensure that the original state (`func`, `mask`, `from`) is correctly restored after the rendering loop.

### Changing how bone influence is calculated
1. Modify the logic within `BoneInfluence.of` (in `./bone-influence`) or adjust how `this.influences` is populated in `this.look()` if the calculation needs to change based on scene context.

## Contracts & pitfalls
- The `draw` method relies on `Camera.mainCamera` existing and being valid.
- The rendering process assumes the GL context (`this.gl`) supports `gl.POLYGON_OFFSET_FILL`.
- The `mesh` method assumes that if `buffers.interleaved` is true, the attribute pointers are correctly set up for interleaved data (though the current implementation seems to handle non-interleaved attributes separately).
- The `look` method assumes `skeleton.skins` contains all necessary `SkinnedMeshRendererBehaviour` instances for the character.

## Configuration
No configuration.
