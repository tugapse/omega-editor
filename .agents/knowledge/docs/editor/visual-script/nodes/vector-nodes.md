# Vector Nodes (`src/editor/visual-script/nodes/vector-nodes.ts`)

This file defines the static collection `VECTOR_NODES`, which contains definitions for various mathematical vector operations available within the visual scripting environment.

## Look here to
- add a new vector operation node (e.g., dot product)
- change the default values for inputs on `vec3.make`
- modify the output type or label for any existing vector node
- alter the evaluation logic (`eval`) for `vec3.add` or `vec3.scale`
- find the definition for all available vector nodes

## Not here
- The definition of `VsNodeDef` structure itself (see `./vs-node-definition`).
- The execution context (`ctx`) used within the `eval` functions.

## How it works
### Defining Vector Nodes
1. The file initializes the constant array `VECTOR_NODES`.
2. Each element in this array is a `VsNodeDef` object, defining a specific vector operation (e.g., `vec3.make`, `vec3.add`).
3. Each definition specifies inputs (with types and defaults), outputs (with types), and an `eval` function that determines the node's output based on the context inputs.

## Changing it
### Adding a new vector node (e.g., `vec3.dot`)
1. Define a new object conforming to `VsNodeDef` within the `VECTOR_NODES` array.
2. Specify the `type`, `category` ('vector'), and `labelKey` for the new node.
3. Define the necessary `inputs` (e.g., two `vec3` inputs).
4. Implement the `eval(ctx)` function to calculate the desired result (e.g., dot product).
5. Ensure the output type matches the expected return type.

## Contracts & pitfalls
- The `eval` functions must return an object matching the node's defined outputs.
- Input types (`number`, `vec3`) must match the expected data structure when accessing `ctx.input()`.
- The `eval` functions currently return string representations of mathematical expressions, which implies downstream execution logic must parse these strings.

## Configuration
No configuration.
