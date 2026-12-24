# Math Nodes (`src/editor/shader-graph/nodes/math-nodes.ts`)

This file defines the collection of standard mathematical operations (addition, sine, lerp, etc.) available as nodes within the shader graph system.

## Look here to
- Add a new mathematical operation (e.g., logarithm) to the shader graph.
- Modify the default input values for existing math nodes like `multiply` or `divide`.
- Change the GLSL expression generated for a specific math function like `lerp` or `smoothstep`.
- Alter the default port types or labels for any math node inputs.

## Not here
- The definition of a generic node structure: handled by `./node-definition`.
- The logic for how nodes are rendered or connected in the graph editor.

## How it works
### Defining Math Nodes
1. The `math` function acts as a factory, accepting a name, a list of input port definitions (`PortDef[]`), a GLSL generation function, and an optional output port definition.
2. It returns a `NodeDef` object, which specifies the node type (e.g., `math.add`), category ('math'), and the `emit` function.
3. The `emit` function takes an `EmitContext` and executes the provided GLSL lambda, returning the resulting shader code fragment.
4. The `MATH_NODES` array is constructed by calling `math` for each specific operation (e.g., `math('add', ...)`), populating the list of available nodes.

### Creating Defaulted Inputs
1. The `one` helper function is used to create a `PortDef` that automatically defaults to a specific value (e.g., `[1]` for multiplication constants).
2. This helper is used when defining nodes like `multiply` or `divide` to set constant input values.

## Changing it
### Adding a new mathematical function (e.g., 'log')
1. Define the necessary input ports for the new function, potentially using `A` or `X` as a base.
2. Call the `math` factory function, providing the new name ('log'), the input ports, and a GLSL lambda that generates the corresponding function call (e.g., `(c) => 'log(${c.input("x")})'`).
3. Add the resulting `NodeDef` to the `MATH_NODES` array.

### Adjusting the `lerp` behavior
1. Locate the `math('lerp', ...)` entry in `MATH_NODES`.
2. Modify the GLSL lambda to change the mixing logic (e.g., changing `mix` to a custom interpolation function).
3. If input defaults need changing, modify the port definitions used in the `lerp` call.

## Contracts & pitfalls
- The GLSL lambda provided to `math` must correctly reference input values using `c.input('port_id')`.
- The `dot` and `length` nodes specifically output a `FLOAT_OUT` port, meaning their result is expected to be a single float value, not a vector.
- The `remap` node relies on the division by `max(..., 0.00001)` to prevent division by zero when `in_max` equals `in_min`.
- Port definitions like `A` and `B` default to `[0]`, which implies vector/dynamic inputs start at zero if unconnected.

## Configuration
No configuration.
