# Logic Nodes (`editor/visual-script/nodes/logic-nodes.ts`)

This file defines the static array `LOGIC_NODES`, which contains the definitions for various logical operations available within the visual scripting environment.

## Look here to
- Define a new logical operation node type for the visual script.
- Modify the comparison operator logic within the `logic.compare` node.
- Change the default input types or values for any logic node.
- Implement a new logic node that takes more than two inputs.

## Not here
- The definition of `VsNodeDef` structure: found in `./vs-node-definition`.
- How the nodes are actually rendered or used in the editor UI.

## How it works
### Defining Logic Nodes
1. The `LOGIC_NODES` array is initialized, containing several node definitions (`logic.compare`, `logic.and`, `logic.or`, etc.).
2. Each node definition specifies its `type`, `category`, input/output ports, and evaluation logic (`eval`).
3. For `logic.compare`, the `eval` function reads the selected operator (`op`) from settings and constructs a string expression using the inputs `a` and `b`.
4. For other nodes (`logic.and`, `logic.or`, etc.), the `eval` function directly constructs a string expression based on the boolean inputs.

## Changing it
### Adding a new logic node type
1. Define a new object conforming to `VsNodeDef` and add it to the `LOGIC_NODES` array.
2. Specify the `type`, `category`, and required inputs/outputs for the new node.
3. Implement the `eval(ctx)` function to correctly generate the output expression string based on the node's inputs.

## Contracts & pitfalls
- The `eval` function for `logic.compare` relies on specific string parsing of the `op` setting to determine the correct JavaScript comparison operator (`===`, `!==`, etc.).
- The input types (`number`, `boolean`, `any`) defined in the node structure dictate how the visual editor handles data flow, which must match the expectations of the `eval` logic.
- The `logic.compare` node's `eval` function has a fallback logic: if the selected operator is not explicitly '==' or '!=', it defaults to '===' if it's a relational operator, or '===' if it's neither.

## Configuration
No configuration.
