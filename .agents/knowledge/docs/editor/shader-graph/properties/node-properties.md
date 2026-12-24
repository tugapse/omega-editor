# NodeProperties (`src/editor/shader-graph/properties/node-properties.ts`)

This component manages and displays the settings and unlinked input values for a selected node within the shader graph editor.

## Look here to
- How to display the settings for a specific node defined by `NodeRegistry.forNode(node)`?
- Where to find the list of unlinked inputs for the currently selected node?
- How to update a node's value (setting or input) from the properties panel?
- How to handle texture options provided via the `images` input?
- Where are the error messages associated with the selected node displayed?

## Not here
- The definition of a node or its settings: found in `../nodes/node-definition`.
- The graph structure and links: managed by `ShaderGraphState` ([../state/shader-graph.state.md]).
- The logic for determining which inputs are visible: handled by `visibleInputs` ([../canvas/node-layout.md]).
- The definitions of built-in textures: defined in `BUILTINS` within this file.

## How it works
### Displaying Node Properties
1. The component initializes by injecting `ShaderGraphState` and accessing the `selectedNode` via `this.node()`.
2. It computes the node's definition (`this.def()`) by looking up the `selectedNode` in `NodeRegistry.forNode()`.
3. It computes the available settings (`this.settings`) from the node's definition.
4. It computes the list of editable, unlinked inputs (`this.inputs`) by filtering `visibleInputs` against existing links in `this.state.graph().links`.
5. It computes any graph problems (`this.problems`) by mapping `this.state.result().problems`.

### Setting Node Values
1. To set a generic value, `this.set(key, value)` calls `this.state.setValue(node.id, key, value)` on the state.
2. To set a number array, `this.setNumber(key, numbers, index, raw)` parses the raw string to a finite number and updates the array in the state.
3. To set a hex color, `this.setHex(key, numbers, hex)` converts the hex string to a color value and updates the state.
4. To resize a dynamic input, `this.setSize(field, raw)` parses the size and updates the input port's value array in the state.

## Changing it
### Modifying Node Settings
1. Update the logic within `protected setting(def: SettingDef)` if the retrieval mechanism for a specific setting needs changing.
2. If the structure of `SettingDef` changes, update how `this.settings` is consumed.
3. If the state update mechanism changes, modify `protected set(key: string, value: NodeValue)`.

### Changing Input Filtering Logic
1. Modify the filtering logic inside `protected readonly inputs` if the criteria for an input being editable (e.g., excluding implicit or texture types) needs adjustment.
2. If the definition of a link changes, the filtering against `this.state.graph().links` must be updated.

## Contracts & pitfalls
- The component assumes `this.node()` returns a non-null value when attempting to access settings or inputs, otherwise computed properties return empty arrays.
- `protected setting(def: SettingDef)` relies on `this.node()!` and `this.def()!` being non-null; failure to ensure this results in runtime errors.
- `protected setNumber` requires the input `raw` string to successfully parse into a finite `Number` for the update to occur.
- The `images` input must conform to `TextureOption[]` for texture settings to function correctly.

## Configuration
No configuration.
