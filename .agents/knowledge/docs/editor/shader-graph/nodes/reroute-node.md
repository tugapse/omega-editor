# RerouteNode (`editor/shader-graph/nodes/reroute-node.ts`)

This file defines the structure and utility functions for the Reroute node, which acts as a connection point to redirect data flow between other nodes in the shader graph.

## Look here to
- Define a new utility node type similar to Reroute.
- Find the specific node type identifier used for rerouting logic.
- Check the default input/output structure for the Reroute node.
- Determine how the Reroute node passes its input value to its output.

## Not here
- The full definition of a `GraphNode` structure ([../model/graph-types.md]).
- The definition of a `NodeDef` structure ([./node-definition.md]).

## How it works
### Defining Reroute Node Structure
1. The constant `REROUTE` is defined as `'utility.reroute'`.
2. The array `REROUTE_NODES` is initialized, containing a single `NodeDef` entry for the Reroute node.
3. This definition specifies one dynamic input port named 'in' (defaulting to `[0]`) and one dynamic output port named 'out'.
4. The `emit` function for this node is defined to return an object where the 'out' property receives the value from the input port 'in' (`ctx.input('in')`).

### Checking Node Type
1. The function `isReroute` takes a node object (containing only the 'type' property) and returns `true` if the node's type matches `REROUTE`.

## Changing it
### Modifying Reroute Node Inputs/Outputs
1. Update the `inputs` or `outputs` array within `REROUTE_NODES` to change port definitions.
2. If changing the port structure, ensure the `emit` function correctly accesses the new input/output ports using `ctx.input()`.
3. No other files appear to require modification based on this file's content.

## Contracts & pitfalls
- The `emit` function strictly relies on the input port being named 'in' to pass its value to the output port named 'out'.
- The `isReroute` function expects the input node object to possess a `type` property matching the expected string literal.

## Configuration
No configuration.
