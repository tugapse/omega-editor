# Texture Nodes (`src/editor/shader-graph/nodes/texture-nodes.ts`)

This file defines the concrete node definitions for texture sampling and normal map extraction within the shader graph system.

## Look here to
- How to add a new texture operation node to the shader graph?
- Where is the definition for the `texture.sample` node located?
- How to modify the default behavior when a texture input is missing for a node?
- What are the specific inputs and outputs for the `texture.normal_map` node?

## Not here
- The definition of `NodeDef` or `PortDef` structures ([./node-definition.md](/src/editor/shader-graph/nodes/node-definition.md)).
- The logic for context problem reporting (`ctx.problem`).

## How it works
### Defining Texture Sample Node
1. The `SAMPLE` node is defined, requiring a texture input (`TEXTURE`) and a UV input (`UV`).
2. The `emit` function first calls `textureOf(ctx)` to check if the texture input is linked.
3. If linked, a temporary vector (`v`) is created using the expression `texture(${texture}, ${ctx.input('uv')})`. If not linked, `v` defaults to `vec4(1.0)`.
4. The node returns an object mapping output IDs (`rgba`, `rgb`, `r`, `g`, `b`, `a`) to the corresponding values derived from `v`.

### Defining Normal Map Node
1. The `NORMAL_MAP` node is defined, requiring `TEXTURE`, `UV`, and an optional `strength` float input.
2. The `emit` function calls `textureOf(ctx)` to check for the texture.
3. If `texture` is null, it immediately returns `{ out: 'i.normal' }`.
4. If linked, a temporary vector (`vec3`) is created using the expression `graphTangentNormal(i, texture(${texture}, ${ctx.input('uv')}).rgb, ${ctx.input('strength')})`.
5. The node returns an object containing the calculated normal vector under the `out` key.

## Changing it
### Adding a new texture node type
1. Define a new `NodeDef` constant following the structure of `SAMPLE` or `NORMAL_MAP`.
2. Ensure the new node has its required inputs defined using `TEXTURE` or `UV` if necessary.
3. Implement the `emit` function to contain the desired shader logic, utilizing `ctx.temp` or direct return values.
4. Add the new node definition to the `TEXTURE_NODES` export array.

## Contracts & pitfalls
- `textureOf(ctx)` must be called first in the `emit` function to determine if the texture input is valid; if not, the node emits a `texture_not_linked` problem.
- The `SAMPLE` node's fallback value for a missing texture is hardcoded to `vec4(1.0)`.
- The `NORMAL_MAP` node has a specific early exit path that returns `'i.normal'` if the texture is missing, bypassing the `graphTangentNormal` call.

## Configuration
No configuration.
