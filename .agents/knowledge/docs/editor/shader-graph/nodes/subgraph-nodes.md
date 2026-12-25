# Subgraph Nodes (`src/editor/shader-graph/nodes/subgraph-nodes.ts`)

This file defines the structural definitions (`NodeDef`) for the two types of nodes that represent the interface of a subgraph: `INPUT` and `OUTPUT`.

## Look here to
- How to define the default values for a subgraph's input port when nothing is linked.
- Where to find the `NodeDef` structures for subgraph inputs and outputs.
- How the port type of a subgraph node is determined based on its 'size' setting.
- How to retrieve the name of a subgraph port, using a fallback if the setting is empty.

## Not here
- The full definition of `GraphNode` or `PortType` (see `../model/graph-types`).
- The logic for creating literal values (see `../model/port-types`).
- The overall structure of the shader graph (see `../model/graph-types`).

## How it works
### Defining Subgraph Input Node (`INPUT`)
1. The `INPUT` node is defined with `SUBGRAPH_INPUT` type and settings for `NAME` and `SIZE`.
2. The `specialize(node)` method dynamically adjusts the node definition:
    a. It calculates the port type using `subgraphPortType(node)`.
    b. It determines the size from `node.values['size']`.
    c. It creates the output port (`out`) using `subgraphPortName(node, '')` for its label.
    d. It returns a specialized definition where the input port's type is set by `subgraphPortType(node)` and its default value is an array of zeros matching the calculated size.
3. The `emit` function returns the value from the input port named 'default' provided in the context.

### Defining Subgraph Output Node (`OUTPUT`)
1. The `OUTPUT` node is defined with `SUBGRAPH_OUTPUT` type and settings for `NAME` and `SIZE`.
2. The `specialize(node)` method dynamically adjusts the node definition:
    a. It calculates the port type using `subgraphPortType(node)`.
    b. It determines the size from `node.values['size']`.
    c. It creates the input port (`value`) using `subgraphPortName(node, '')` for its label.
    d. It returns a specialized definition where the input port's type is set by `subgraphPortType(node)` and its default value is an array of zeros matching the calculated size.
3. The `emit` function returns the value from the input port named 'value' provided in the context.

### Determining Default Output Value
1. `subgraphOutputDefault(node)` is called to get the default GLSL string for an output.
2. It first determines the port type using `subgraphPortType(node)`.
3. It checks `node.values['value']`; if it is an array, it uses that array; otherwise, it defaults to an empty array.
4. It returns the result wrapped in `literal(type, ...)`.

## Changing it
### Changing the available sizes for subgraph ports
1. Modify the `SIZES` constant array in this file.
2. Update the `options` array within the `SIZE` setting definition to reflect the new sizes.
3. Ensure any dependent logic in `subgraphPortType` correctly handles the new size values.

### Altering the default value structure for subgraph inputs
1. Modify the `default` value in the `inputs` array of the `INPUT` node definition.
2. If the default should no longer be an array of zeros, update the logic within `INPUT.specialize(node)` to match the new expected structure based on `size`.

## Contracts & pitfalls
- The `subgraphPortType` function relies on `node.values['size']` being convertible to a string that matches one of the defined `SIZES` for correct type inference.
- The `specialize` methods assume that `node.values['size']` will resolve to a number between 1 and 4, defaulting to 1 if missing or invalid.
- The `subgraphPortName` function relies on the `name` setting being present on the node values; if it is missing, the provided `fallback` string is used.
- The `subgraphOutputDefault` function assumes that if `node.values['value']` is not an array, it should default to an empty array `[]` for GLSL generation.

## Configuration
No configuration.
