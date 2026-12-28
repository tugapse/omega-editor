# VsNodeProperties (`src/editor/visual-script/properties/vs-node-properties.ts`)

This component renders the right-panel inspector for a selected Visual Script node, displaying its configurable properties and any compiler problems associated with it.

## Look here to
- How to display the input properties for the currently selected Visual Script node?
- Where is the logic to filter out linked or execution-type ports when showing inputs?
- How to programmatically update a node's property value from the inspector?
- How to retrieve the compiler errors (`problems`) for the selected node?
- What is the mechanism for selecting a specific node ID in the editor?

## Not here
- The definition of a node's structure or its available settings are defined in `../nodes/vs-node-definition` and `../nodes/vs-node-registry`.
- The core state management for the graph and node selection is handled by `VisualScriptState` ([../state/visual-script.state.md]).
- Internationalization strings are managed via `../visual-script.i18n`.

## How it works
### Initializing Properties Display
1. The component initializes by injecting `VisualScriptState` and accessing the `selectedNode` via `this.state.selectedNode`.
2. The `def` computed property retrieves the full node definition using `VsNodeRegistry.forNode(node, this.state.graph())` if a node is selected.
3. The `settings` computed property exposes the node's settings array from the definition.
4. The `inputs` computed property filters the node's definition inputs, excluding those already linked in the graph or those marked as execution/special types, and constructs `InputField` objects using the node's current values or defaults.
5. The `problems` computed property maps the state's results to display node-specific errors using the `tr` function.

### Setting Node Values
1. A user interacts with an input field, triggering the `set(key, value)` method.
2. `set` checks if a node is selected and then calls `this.state.setValue(node.id, key, value)` to update the state.

## Changing it
### Modifying Input Filtering Logic
1. Locate the `inputs` computed property in `VsNodeProperties`.
2. Adjust the filtering logic within the `.filter()` call to include or exclude specific `VsPortType`s or link conditions.
3. If changing the definition of what constitutes a "linked" port, ensure the logic in `this.state.graph().links.filter(...)` remains consistent with how links are created elsewhere.

### Changing Default Value Calculation
1. Modify the fallback logic within the `inputs` computed property.
2. If the default value calculation needs to change based on port type, update the call to `defaultValueFor(port.type as any)`.

## Contracts & pitfalls
- The component relies on `VisualScriptState` correctly maintaining the `selectedNode` and the `graph()` structure.
- The `inputs` computed property assumes that `VsNodeRegistry.forNode` returns a valid definition object (`def`) if a node is selected.
- The `setNumber` method assumes that the `raw` string input can be parsed into a finite number; non-finite inputs are silently ignored.
- The `inputs` computed property explicitly excludes ports of type 'entity', 'behaviour', 'list', and 'any' from being displayed as editable inputs.

## Configuration
No configuration.
