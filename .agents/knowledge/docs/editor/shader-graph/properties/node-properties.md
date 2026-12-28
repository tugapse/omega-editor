# NodeProperties (`src/editor/shader-graph/properties/node-properties.ts`)

This component manages and displays the settings and unlinked input values for a selected node within the shader graph editor.

## Look here to
- How to update the value of a specific setting on the selected node?
- Where to find the list of unlinked inputs for the currently selected node?
- How to change the currently selected node in the editor?
- What are the built-in texture options available for properties?
- How to handle input values that are dynamic in size?

## Not here
- The definition of a node or its settings: found in [../nodes/node-definition.md].
- The logic for compiling the graph: referenced via `settingOf` from [../compiler/graph-compiler.md].
- The structure of the graph itself (links, nodes): managed by [../state/shader-graph.state.md].

## How it works
### Displaying Node Properties
1. The component initializes by injecting `ShaderGraphState` and reading the `selectedNode` via `this.node()`.
2. It determines the node's definition (`this.def()`) by looking up the node ID in `NodeRegistry.forNode(node)`.
3. It calculates the available settings (`this.settings`) from the node definition.
4. It computes the list of unlinked inputs (`this.inputs`) by filtering visible inputs that are not linked to the selected node, are not implicit, and are not of type 'texture'.
5. The component renders the UI using `node-properties.html`, utilizing `GradientField` for rendering gradient properties.

### Updating Node Values
1. To update a setting, call `this.set(key, value)` which calls `this.state.setValue(node.id, key, value)`.
2. To update a number setting, use `this.setNumber(key, numbers, index, raw)` after parsing the raw input string to a finite number.
3. To update a hex color setting, use `this.setHex(key, numbers, hex)` after converting the hex string to a color value using `hexToColor`.
4. To change the selected node, call `this.selectNode(id)` which uses `this.state.select(id, false)`.

## Changing it
### Modifying how unlinked inputs are filtered
1. Modify the logic within `this.inputs` computed property.
2. Adjust the filtering conditions: `!linked.has(p.id) && !p.implicit && p.type !== 'texture'`.
3. Ensure that `visibleInputs` from [../canvas/node-layout.md] is correctly providing the list of potential inputs.

### Changing how node settings are retrieved
1. Modify the `this.def()` computed property to change how `NodeRegistry.forNode(node)` is called or what it returns.
2. If the structure of `NodeRegistry` changes, the `this.settings` computed property will need review.

## Contracts & pitfalls
- The component relies on `this.node()` being non-null when calling `this.setting(def)` or `this.set()`.
- `this.numbers(def)` assumes that if `this.setting(def)` is not an array, it should default to an empty array `[]`.
- `this.setHex` assumes that if the input `numbers` array is shorter than 4, the alpha channel defaults to 1 (`numbers[3] ?? 1`).
- The `this.inputs` logic explicitly excludes inputs where `p.type === 'texture'`.

## Configuration
No configuration.
