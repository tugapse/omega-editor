# Constant Nodes (`editor/shader-graph/nodes/constant-nodes.ts`)

This file defines the structure and default instances for constant nodes within the shader graph system.

## Look here to
- Define a new type of constant node (e.g., a new scalar type).
- Change the default values for existing constant nodes like `float` or `vec3`.
- Add a new constant node type to the available graph elements.

## Not here
- The definition of `NodeDef` structure: located in [./node-definition.md](/editor/shader-graph/nodes/node-definition.md).
- The definition of `PortType` or `literal`: located in [../model/graph-types.md](/editor/shader-graph/nodes/../model/graph-types.md) or [../model/port-types.md](/editor/shader-graph/nodes/../model/port-types.md).

## How it works
### Defining a Constant Node
1. Call the `constant` function, providing a unique `name`, the output `type` (`PortType`), the `kind` ('number', 'vector', or 'color'), and a default `value` array.
2. The `constant` function constructs a `NodeDef` object, setting its type to `constant.<name>` and defining its output port.
3. The `emit` function within the `NodeDef` is defined to return a literal value based on the stored setting.
4. The `CONSTANT_NODES` export aggregates these definitions into a read-only array.

## Changing it
### Adding a new constant node type
1. Call the `constant` function with the desired `name`, `PortType`, `kind`, and default `value`.
2. Add the resulting object to the `CONSTANT_NODES` array export.

## Contracts & pitfalls
- The `kind` parameter ('number', 'vector', 'color') must match the expected structure of the `value` array passed to `constant`.
- The `emit` function relies on `ctx.setting('value')` returning an array matching the expected `PortType`.

## Configuration
No configuration.
