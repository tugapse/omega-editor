# Property Nodes (`editor/shader-graph/nodes/property-nodes.ts`)

This file defines the structure and factory functions for property nodes—nodes that expose material properties or global shader values within a shader graph.

## Look here to
- How to create a new property node for a specific type (float, color, texture, etc.)
- Where the default values for built-in property nodes are defined
- How to define a global shader value accessible across the graph
- What the `emit` function does when a property or global node is evaluated
- How to register the predefined set of property and global nodes (`PROPERTY_NODES`)

## Not here
- The definition of `NodeDef` or `PortDef` structures ([./node-definition.md](/editor/shader-graph/nodes/node-definition.md)).
- The definition of `NodeValue` or `PortType` ([../model/graph-types.md](/editor/shader-graph/model/graph-types.md)).
- The implementation of context methods like `ctx.problem` or `ctx.property`.

## How it works
### Creating a standard property node
1. Call `property(kind, value)` to generate a `NodeDef` for a specific property type (`kind`).
2. The function determines the output `PortType` based on `kind` (e.g., 'vec4' for 'color').
3. It constructs the `settings` array, which includes fields for `name` and `value` (default).
4. The `emit` function executes: it checks if the node has a `name`; if not, it emits a problem; otherwise, it calls `ctx.property` to resolve the value using the provided name and setting.

### Creating a global property node
1. Call `global(kind, value)` to generate a `NodeDef` for a global shader value.
2. The function determines the output `PortType` based on `kind`.
3. It constructs the `settings` array, including `name` and `value` (default).
4. The `emit` function executes: it checks if the node has a `name`; if not, it emits a problem; otherwise, it calls `ctx.global` to resolve the value using the provided name and setting.

## Changing it
### Adding a new standard property type
1. Determine the appropriate `PropertyKind` (e.g., 'float', 'vec3').
2. Call `property(newKind, defaultValue)` to generate the new `NodeDef`.
3. Add the resulting node definition to the `PROPERTY_NODES` array in `editor/shader-graph/nodes/property-nodes.ts`.

### Adding a new global shader value
1. Determine the appropriate `GlobalKind` (e.g., 'vec3').
2. Call `global(newKind, defaultValue)` to generate the new `NodeDef`.
3. Add the resulting node definition to the `PROPERTY_NODES` array in `editor/shader-graph/nodes/property-nodes.ts`.

## Contracts & pitfalls
- The `emit` function for both `property` and `global` nodes requires a non-empty `name` setting; otherwise, a problem is emitted.
- The `property` node's `emit` function relies on `ctx.property` resolving the value correctly based on the node's name and settings.
- The `global` node's `emit` function relies on `ctx.global` resolving the value correctly based on the node's name and settings.
- The `PROPERTY_NODES` array defines the concrete set of available nodes; adding a new type requires updating this list.

## Configuration
No configuration.
