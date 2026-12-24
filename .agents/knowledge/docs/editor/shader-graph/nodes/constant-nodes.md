# Constant Nodes (`src/editor/shader-graph/nodes/constant-nodes.ts`)

This file defines and exports a set of predefined constant node definitions used within the shader graph editor.

## Look here to
- Define a new built-in constant node type (e.g., a new vector size).
- Change the default values for existing constant nodes like 'float' or 'color'.
- Understand the structure of a constant node definition used in the graph.

## Not here
- The definition of `literal` used to create node outputs ([../model/port-types](/src/editor/shader-graph/nodes/constant-nodes.ts#literal)).
- The definition of `NodeDef` or `PortType` ([./node-definition](/src/editor/shader-graph/nodes/constant-nodes.ts#NodeDef) or [../model/graph-types](/src/editor/shader-graph/nodes/constant-nodes.ts#PortType)).

## How it works
### Defining Constant Nodes
1. The `constant` function is called for each desired constant type (e.g., 'float', 'vec2').
2. This function constructs a `NodeDef` object specifying the node's type, category, and output port type.
3. The `settings` array is populated, defining the 'value' setting which holds the default input array.
4. The `emit` function is defined to return a `literal` based on the stored 'value' setting when the node is evaluated.
5. The resulting `NodeDef` objects are collected into the exported `CONSTANT_NODES` array.

## Changing it
### Adding a new constant node type
1. Call the `constant` function with the desired name, `PortType`, `kind`, and default `value` array.
2. Ensure the new node type is added to the `CONSTANT_NODES` array export.

## Contracts & pitfalls
- The `emit` function relies on `ctx.setting('value')` returning an array matching the expected `PortType`.
- The `kind` parameter ('number', 'vector', 'color') must correspond to how the `value` array is structured and interpreted by the rendering backend.

## Configuration
No configuration.
