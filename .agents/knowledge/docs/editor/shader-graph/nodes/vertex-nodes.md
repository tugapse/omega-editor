# Vertex Nodes (`src/editor/shader-graph/nodes/vertex-nodes.ts`)

This file defines the concrete node definitions for the vertex stage of a shader graph, including how mesh vertices are transformed and how vertex data is interpolated for pixel shading.

## Look here to
- How do I modify the vertex position calculation when the 'space' setting is 'world'?
- Where is the logic for transforming normals and tangents based on the graph object matrix?
- How do I change the default behavior for the 'vertex_to_pixel' utility node?
- What are the available options for the 'space' setting on the main vertex output node?

## Not here
- The definition of `EmitContext` or `NodeDef` is in `./node-definition`.
- The specific implementation of `ctx.interpolate` is not detailed here, only its usage in `VERTEX_TO_PIXEL`.

## How it works
### Vertex Output Node Flow
1. The `VERTEX_NODE.emit` function executes, determining if the object space calculation is needed based on `ctx.setting('space') !== 'world'`.
2. If `ctx.linked('position')` is true, the position offset is calculated: either `offset += ${OBJECT} * (${ctx.input('position')} - i.objectPosition);` (if not world space) or `offset += ${ctx.input('position')} - i.position;` (if world space).
3. If `ctx.linked('offset')` is true, the offset is updated: `offset += ${object ? `${OBJECT} * ` : ''}${ctx.input('offset')};`.
4. If `ctx.linked('normal')` is true, the normal is calculated: `normal = normalize(${object ? `transpose(inverse(${OBJECT})) * ` : ''}${ctx.input('normal')});`.
5. If `ctx.linked('tangent')` is true, the tangent is calculated: `tangent = normalize(${object ? `${OBJECT} * ` : ''}${ctx.input('tangent')});`.
6. The function returns an empty object `{}`.

### Vertex to Pixel Interpolation Flow
1. The `VERTEX_TO_PIXEL.emit` function calls `interpolate(ctx)` using the dynamic type and the input value.
2. The `interpolate` function executes `ctx.interpolate(ctx.dynamicType, ctx.input('in'))`.
3. The result is returned in the output structure: `{ out: ... }`.

## Changing it
### Modifying Vertex Position Calculation
1. Locate `VERTEX_NODE.emit`.
2. Modify the conditional logic inside the first `if (ctx.linked('position'))` block to change how the position offset is calculated in world space or object space.
3. Ensure the `OBJECT` constant (`'mat3(graphObjectMatrix())'`) correctly reflects the required transformation matrix for the new calculation.

### Changing Normal/Tangent Transformation
1. Locate the `if (ctx.linked('normal'))` and `if (ctx.linked('tangent'))` blocks within `VERTEX_NODE.emit`.
2. Adjust the transformation applied to `ctx.input('normal')` or `ctx.input('tangent')` by modifying the matrix multiplication logic involving `${OBJECT}`.

## Contracts & pitfalls
- The `OBJECT` constant relies on `graphObjectMatrix()` being available and correctly computed by the runtime environment.
- The `VERTEX_NODE` assumes that if `ctx.linked('position')` is true, the input `ctx.input('position')` is valid for the context's current state.
- The `VERTEX_TO_PIXEL` node relies on the input type (`ctx.dynamicType`) being correctly resolved for the interpolation to function as expected.

## Configuration
No configuration.
