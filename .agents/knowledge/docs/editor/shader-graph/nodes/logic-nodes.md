# Logic Nodes (`src/editor/shader-graph/nodes/logic-nodes.ts`)

This file defines the concrete node definitions for logic operations within the shader graph, such as comparisons, branching, AND, OR, and NOT gates.

## Look here to
- Implement a new comparison type (e.g., 'is_close') in the COMPARE node.
- Change the default behavior or GLSL output for the BRANCH node.
- Add a new logical gate (e.g., XOR) to the available logic nodes.
- Modify the default float precision used in the 'equal' comparison within COMPARISONS.

## Not here
- The definition of base node structures: `NodeDef` and `PortDef` are imported from `./node-definition`.
- The logic for how nodes are rendered or placed in the graph.

## How it works
### Defining Comparison Nodes
1. The `COMPARISONS` map defines several comparison functions, each returning a GLSL expression string based on two input variable names (`a` and `b`).
2. The `COMPARE` node uses a setting (`test`) to select one of these comparison functions from `COMPARISONS`.
3. The `emit` function constructs the final GLSL output, wrapping the selected comparison in a ternary operator to return `1.0` (true) or `0.0` (false).

### Defining Branching Logic
1. The `BRANCH` node takes a `condition` (float, expected to be 1 for true), a `yes` value, and a `no` value.
2. The `emit` function evaluates the condition: if `condition > 0.5`, it outputs the `yes` value; otherwise, it outputs the `no` value.

### Generating Generic Logic Gates
1. The `gate` helper function abstracts the creation of standard logic gates (AND, OR, NOT).
2. For binary gates (AND, OR), the `emit` function constructs a GLSL expression using the provided operator (`&&` or `||`) on the inputs, checking if the inputs are greater than 0.5 to determine the output.
3. The `LOGIC_NODES` array aggregates all defined nodes: `COMPARE`, `BRANCH`, and the generated gates.

## Changing it
### Adding a new comparison operator
1. Define a new function in `COMPARISONS` that accepts two strings and returns a GLSL comparison string.
2. Add the new operator key and function to the `COMPARISONS` object.
3. Update the `options` array within the `COMPARE` node definition to include the new operator key.

### Adding a new logic gate (e.g., XOR)
1. Define a new function signature for the gate's GLSL logic (e.g., `(a, b) => `${a} ^ ${b}``).
2. Call the `gate` helper function with the appropriate inputs and the new GLSL logic to create the node definition.
3. Add the resulting node definition to the `LOGIC_NODES` export array.

## Contracts & pitfalls
- The `COMPARE` node relies on the `test` setting value matching a key in `COMPARISONS`; an unset or invalid setting defaults to 'greater'.
- The `BRANCH` node assumes that a condition input of `1` represents true, and the output is determined by comparing the input against `0.5`.
- The `gate` function's `emit` logic for binary gates assumes that inputs are floats and that a value greater than `0.5` represents a logical true state.
- The `equal` comparison uses a fixed tolerance (`0.0001`) for floating-point equality checks.

## Configuration
No configuration.
