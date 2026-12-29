# Normal Nodes (`editor/shader-graph/nodes/normal-nodes.ts`)

This file defines specific shader graph nodes related to calculating or blending surface normals, such as blending two normals or deriving a normal from a height map.

## Look here to
- Define a new node that blends two existing normal inputs.
- Implement a node that calculates a surface normal based on a height map input.
- Understand the structure of `texture.normal_blend` and `texture.normal_from_height` nodes.
- Find the GLSL code snippet used for normal calculation from height.

## Not here
- The definition of `NodeDef`: found in `./node-definition`.
- The complete list of all nodes: found in `NORMAL_NODES` export.

## How it works
### Defining BLEND node
1. The `BLEND` node is defined with `type: 'texture.normal_blend'`.
2. It accepts two `vec3` inputs (`a` and `b`), both implicitly typed as mesh normals (`i.normal`).
3. The `emit` function calculates the output normal by summing the two inputs and subtracting the mesh's normal, then normalizing the result: `normalize(${ctx.input('a')} + ${ctx.input('b')} - i.normal)`.

### Defining FROM_HEIGHT node
1. The `FROM_HEIGHT` node is defined with `type: 'texture.normal_from_height'` and is marked as `pixelOnly: true`.
2. It accepts a `float` height and a `float` strength input.
3. The `emit` function declares the `FROM_HEIGHT_GLSL` function within the context (`ctx.declare`).
4. It returns the output by calling the declared function using the height and strength inputs: `ctx.temp('vec3', \`sgNormalFromHeight(i, ${ctx.input('height')} * ${ctx.input('strength')})\`)`.

## Changing it
### Adding a new normal calculation node
1. Define a new `NodeDef` object following the structure of `BLEND` or `FROM_HEIGHT`.
2. Provide the necessary inputs, outputs, and the `emit` function logic.
3. Add the new node definition to the `NORMAL_NODES` array export.

## Contracts & pitfalls
- The `BLEND` node assumes inputs `a` and `b` are valid normals (`i.normal`).
- The `FROM_HEIGHT` node relies on the `FROM_HEIGHT_GLSL` function being correctly declared and available in the shader context.
- The `FROM_HEIGHT` node is explicitly marked as `pixelOnly: true`.

## Configuration
No configuration.
