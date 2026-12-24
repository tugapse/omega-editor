# UserNode (`src/editor/shader-graph/user-nodes/user-node.ts`)

This file defines the structure and logic for user-defined nodes, which are either custom GLSL function bodies or subgraphs imported by the user.

## Look here to
- How to correctly format a user node's GLSL body for compilation.
- Where to check for naming conflicts or invalid IDs in user node ports.
- How to convert a user node definition into a `NodeDef` for the graph system.
- What the system expects when a user node input is not linked (implicit values).
- How to check if a user node's GLSL reads scene data or lighting information.

## Not here
- The definition of a `ShaderGraph` or `PortType` (see `../model/graph-types`).
- The specific implementation of `subgraphNodeDef` (see `./subgraph-node`).
- The definition of `NodeDef` or `PortDef` (see `../nodes/node-definition`).

## How it works
### Creating a GLSL User Node Definition
1. The system receives a `UserNode` containing `name`, `inputs`, `outputs`, and `glsl`.
2. `userNodeProblems` validates the node structure (name, outputs, ID validity, reserved names).
3. If valid, `userNodeDef` is called, which determines if the node contains a `graph` (subgraph).
4. If it is a pure GLSL node, `userFunctionName` generates the unique function name, and `userFunction` wraps the user's `glsl` body into a complete GLSL function signature, including input/output parameters.
5. The `emit` function within the resulting `NodeDef` executes:
    a. It checks for validation problems and reports them via `ctx.problem`.
    b. It checks if any texture inputs are unlinked and reports a `texture_not_linked` problem if so.
    c. It calls `ctx.declare` with the generated function name and body.
    d. It declares temporary variables for outputs using `ctx.temp`.
    e. It generates the final call line using `ctx.line` that invokes the user function, passing in inputs and output temporaries.
    f. It returns an object mapping output IDs to their temporary variables.

### Creating a Subgraph User Node Definition
1. If `node.graph` exists, `userNodeDef` calls `subgraphNodeDef` using the `userNodeType` derived from the asset ID.

## Changing it
### Modifying the implicit input values
1. Update the `IMPLICIT_INPUTS` constant in this file to change the GLSL string or `PortType` for a specific `UserImplicit` (e.g., changing `i.uv` to something else).
2. Ensure the corresponding `PortType` matches the expected type in the `UserPort` definition.

### Changing the node type identifier format
1. Modify the `USER_NODE_PREFIX` constant to change how user nodes are identified in the graph.
2. If changing the legacy format, update the `LEGACY_USER_TYPE` regex and the `currentNodeType` function accordingly.

## Contracts & pitfalls
- Port IDs must conform to `IDENTIFIER` regex, be less than or equal to `USER_ID_MAX` (32), and not contain `__`.
- Port IDs cannot be in the `RESERVED` set or start with `gl_`.
- A user node must have at least one output (`no_outputs` check).
- If a user node has a texture output, it must be explicitly checked for in `userNodeProblems`.
- If a user node has texture inputs, the `emit` context must confirm they are linked via `ctx.linked(port.id)` or a `texture_not_linked` problem is raised.
- The `userFunction` assumes that inputs are passed as parameters and outputs are declared as `out` parameters in the generated GLSL.

## Configuration
No configuration.
