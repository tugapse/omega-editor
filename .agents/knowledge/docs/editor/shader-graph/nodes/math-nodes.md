# Math Nodes (`editor/shader-graph/nodes/math-nodes.ts`)

This file defines the collection of standard mathematical operations (arithmetic, trigonometric, vector math) available as nodes within the shader graph editor.

## Look here to
- add a new mathematical operation node to the shader graph
- modify the default input values for existing math nodes like 'add' or 'multiply'
- implement derivative calculations like 'ddx' or 'dFdy'
- change the GLSL expression generated for a specific math function
- adjust the default port types for math nodes (e.g., changing 'dynamic' to 'float')

## Not here
- The definition of a single node structure: handled by `./node-definition`.
- The overall shader graph compilation flow: handled elsewhere.
- The definition of the `EmitContext` or `PortDef`: handled by `./node-definition`.

## How it works
### Defining a Math Node
1. A `NodeDef` is constructed using the `math` helper function, which takes a name, input ports, a GLSL generation function, and an optional output port.
2. The GLSL generation function receives an `EmitContext` (`ctx`) and uses `c.input('port_id')` to retrieve the value from the corresponding input port.
3. The resulting `NodeDef` is added to the `MATH_NODES` array.

### Defining Derivative Nodes
1. The `derivative` helper function is used to create nodes like 'ddx' and 'ddy'.
2. This helper wraps the `math` function, setting `pixelOnly: true` and using a provided GLSL function string (`fn`) that references the input 'x'.

## Changing it
### Adding a new arithmetic operation (e.g., 'modulus_inverse')
1. Define the necessary input ports using `PortDef` constants if they are custom.
2. Call `math('modulus_inverse', [A, B], (c) => `(1.0 / ${c.input('b')})`)` (adjusting GLSL as needed).
3. Append the new node definition to the `MATH_NODES` array.

### Changing the default value for 'multiply'
1. Locate the entry for `math('multiply', ...)` in `MATH_NODES`.
2. Modify the input definitions to use `one(A, [value])` and `one(B, [value])` to set the new default array value.

## Contracts & pitfalls
- The GLSL function passed to `math` must correctly reference inputs using `c.input('port_id')`.
- Nodes like 'multiply' and 'divide' use `one(PortDef, [1])` to enforce a default value of 1.0 for the constant input, which must be maintained if the default behavior is required.
- The 'remap' node relies on the division by `max(${c.input('in_max')} - ${c.input('in_min')}, 0.00001)` to prevent division by zero; this safeguard must not be removed.
- Derivative nodes are explicitly marked with `pixelOnly: true` and rely on the context supporting neighbor access for 'x'.

## Configuration
No configuration.
