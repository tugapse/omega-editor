# Texture Nodes (`src/editor/shader-graph/nodes/texture-nodes.ts`)

This file defines various texture sampling and manipulation nodes used within the shader graph system, including standard sampling, triplanar mapping, and panorama reading.

## Look here to
- Implement a new texture operation node (e.g., a custom texture lookup).
- Modify how the `texture.sample` node calculates its output based on UV coordinates.
- Change the default behavior or inputs for the `texture.triplanar` node.
- Adjust the logic for handling missing texture inputs in any texture node.
- Alter the default values or settings for the `texture.tinted` node.

## Not here
- The definition of a generic node structure: defined in `./node-definition`.
- The definition of the `EmitContext` or `PortDef` types: imported from `./node-definition`.
- How the final compiled shader is executed: this file only defines the node logic.

## How it works
### Node Definition Flow
1. A node (e.g., `SAMPLE`, `TRIPLANAR`) is instantiated with its inputs (`TEXTURE`, `UV`, etc.).
2. The `emit` function is called with an `EmitContext` (`ctx`).
3. `textureOf(ctx)` checks if the required texture input is linked; if not, it calls `ctx.problem` and returns `null`.
4. If the texture is present, the node executes its specific logic (e.g., calling `texture()` or `textureLod()`) using `ctx.input()` values.
5. The result is processed (e.g., using `channels(v)` or directly returning values) and returned by the `emit` function.

### TINTED Node Flow
1. The `emit` function reads `texture_name` and `color_name` from node settings.
2. It checks if these names are non-empty; if not, it calls `ctx.problem`.
3. It retrieves the actual texture and color properties using `ctx.property()`.
4. It constructs the shader expression (`texture(...) * color`) and uses `ctx.temp()` to generate the output.

## Changing it
### Adding a new texture sampling node
1. Define a new `NodeDef` constant following the structure of `SAMPLE` or `SAMPLE_LEVEL`.
2. Define the necessary `PortDef`s for the new node's inputs and outputs.
3. Implement the `emit` function, ensuring it calls `textureOf(ctx)` to handle missing texture links.
4. Add the new node definition to the `TEXTURE_NODES` export array.

### Modifying the `texture.triplanar` calculation
1. Locate the `TRIPLANAR` node definition.
2. Modify the `TRIPLANAR_GLSL` string to change the underlying GLSL logic.
3. Adjust the `emit` function if the required inputs or output types change, ensuring `ctx.declare('triplanar', TRIPLANAR_GLSL)` is called.

## Contracts & pitfalls
- `textureOf(ctx)` assumes that if `ctx.linked('texture')` is true, the input port actually contains a valid texture reference; otherwise, it reports an error.
- The `TINTED` node relies on the existence of properties named by `texture_name` and `color_name` within the context's properties.
- `PANORAMA` relies on specific mathematical constants (`0.15915494`, `0.31830989`) for coordinate conversion; changing these alters the panorama projection mapping.
- `TRIPLANAR` uses `ctx.declare` to inject custom GLSL functions (`sgTriplanar`) into the compilation context.

## Configuration
No configuration.
