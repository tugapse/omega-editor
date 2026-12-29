# Shape Nodes (`src/editor/shader-graph/nodes/shape-nodes.ts`)

This file defines various geometric shape nodes available within the shader graph, including specific implementations for checkerboard, circle, rectangle, and polygon shapes.

## Look here to
- How do I define a new shape node type using the generic `shape` function?
- Where is the definition for the `checkerboard` shape node?
- How can I modify the calculation for the circle shape's distance function?
- What are the default input values for the `rectangle` shape node?

## Not here
- The definition of `NodeDef` or `PortDef` structures ([./node-definition.md](/editor/shader-graph/nodes/node-definition.md)).
- The logic for how the resulting shader output is consumed or rendered.

## How it works
### Defining a generic shape node
1. Call `shape(name, inputs, distance)` to create a node definition.
2. The `emit` function calculates the point `p` by subtracting the `center` input from the `uv` input.
3. It calculates the distance `d` by calling the provided `distance` function with the context and point `p`.
4. It calculates the softness factor `s` by taking the maximum of the `softness` input and 0.0001.
5. The node returns `{ out: (1.0 - smoothstep(-s, s, d)), distance: d }`.

### Checkerboard Node Flow
1. The `CHECKERBOARD` node calculates the cell coordinates by flooring `uv` multiplied by `tiles` and adding a small offset.
2. It returns the output based on whether the sum of the cell coordinates is less than 0.5, using inputs `a` and `b`.

### Shape Node Registration
1. The `SHAPE_NODES` array is constructed by initializing `CHECKERBOARD`.
2. It then calls `shape` to instantiate nodes for 'circle', 'rectangle', and 'polygon', providing specific distance functions for each.

## Changing it
### Adding a new custom shape
1. Define the required `PortDef` inputs for the new shape.
2. Implement the distance calculation logic as a function matching the signature `(ctx: EmitContext, p: string) => string`.
3. Call `shape('new_name', [new_inputs], distance_function)` to generate the `NodeDef`.
4. Add the resulting node definition to the `SHAPE_NODES` array.

### Modifying the Rectangle shape calculation
1. Locate the `shape('rectangle', ...)` entry in `SHAPE_NODES`.
2. Update the distance function provided to `shape` to change the logic for calculating `q` or the final return expression.
3. Ensure any new input ports required by the modified logic are added to the input list of the `shape` call.

## Contracts & pitfalls
- The `shape` function assumes that the `distance` function provided will return a valid GLSL expression string.
- The `emit` function for generic shapes relies on `ctx.input('uv')` and `ctx.input('center')` being correctly provided by upstream nodes.
- The `CHECKERBOARD` node relies on `tiles` being a positive vector for correct cell calculation.

## Configuration
No configuration.
