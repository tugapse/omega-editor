# NodeProperties (`src/editor/shader-graph/properties/node-properties.ts`)

This component manages and displays the settings and unlinked input values for a selected node within the shader graph editor.

## Look here to
- How to list the project's cubemaps for a node property?
- Where to find the list of all available texture options for a node?
- How to programmatically update a node's setting value (e.g., number, hex)?
- How to handle the selection of a different node in the graph?
- What determines which inputs are shown in the properties panel?

## Not here
- The definition structure of a node or its settings: defined in `../nodes/node-definition`.
- The logic for how links are created or managed in the graph: handled by `ShaderGraphState`.
- The core logic for reading asset files: handled by `AssetsExplorerService` ([editor/assets/explorer/assets-explorer.service.md]).
- The definition of port types: referenced in `../model/port-types`.

## How it works
### Initialization and Data Loading
1. The component initializes by injecting `ShaderGraphState` and `AssetsExplorerService`.
2. `protected readonly cubemaps` is computed by filtering assets from `AssetsExplorerService` that match the 'cubemap' slot type.
3. `protected readonly node` is derived from `this.state.selectedNode`.
4. `protected readonly def` is computed by looking up the node definition using `NodeRegistry.forNode(node)`.
5. `protected readonly settings` is computed from the node's definition.
6. `protected readonly inputs` is computed by filtering visible inputs (`visibleInputs`) to exclude linked, implicit, or sampler ports, then mapping them to include current values from `node.values`.

### Setting Node Values
1. To set a general value, `protected set(key, value)` calls `this.state.setValue(node.id, key, value)`.
2. To set a number array, `protected setNumber` parses the raw string, updates the specific index in a copy of the numbers, and calls `this.set`.
3. To set a hex color, `protected setHex` converts the hex string to a color value and calls `this.set`.
4. To set a color input, `protected setColorInput` converts the hex string and slices the resulting color to match the required number length before calling `this.set`.
5. To set a dynamic input size, `protected setSize` parses the raw string to determine the required size and creates an array of default values before calling `this.set`.

## Changing it
### Modifying the list of available textures
1. Update the `images` input signature in `NodeProperties` if new texture types need to be supported.
2. Update the calling component to pass the new `TextureOption[]` array to the `images` input.

### Changing how unlinked inputs are filtered
1. Modify the filtering logic within `protected readonly inputs` computed property.
2. Adjust the conditions checking `linked.has(p.id)`, `p.implicit`, or `isSampler(p.type)` to include or exclude different port types.

### Changing the default built-in textures
1. Modify the `BUILTINS` constant array in `NodeProperties`.
2. Ensure any new built-in texture URIs are correctly registered or referenced elsewhere if they require external setup.

## Contracts & pitfalls
- The component relies on `this.state.selectedNode` being non-null for settings and inputs to be meaningful.
- `protected setting(def)` assumes `this.node()!` and `this.def()!` are present; failure to select a node or find its definition will cause runtime errors.
- `protected setNumber` requires the raw input to be a finite number; non-finite inputs are silently ignored.
- `protected setColorInput` assumes the input field has at least 4 numbers (`field.numbers[3] ?? 1`) to correctly derive the alpha channel for hex conversion.

## Configuration
No configuration.
