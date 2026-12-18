# TreePanel (`src/editor/props/creator/panels/tree-panel/tree-panel.ts`)

This component manages the visual and interactive representation of a tree structure defined by a `TreeRecipe`, allowing users to select, add, modify, and apply presets to the tree nodes.

## Look here to
- How to programmatically add a new 'branch' or 'leaf' node after the currently selected node.
- Where to modify the logic for applying a predefined tree structure using `TREE_PRESETS`.
- How to change the visual shape of the leaves or set specific color properties of the tree.
- What happens when the maximum number of nodes (`MAX_TREE_NODES`) is reached during tree construction.
- How to update a specific `TreeNode` in the existing tree structure.

## Not here
- The definition of `TreeNode` or `TreeRecipe`: found in [editor/props/prop-types.md](/editor/props/prop-types.md).
- The logic for toggling inspector panels: handled by [editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md](/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md).
- The definition of tree presets: located in [editor/props/generators/tree/tree-presets.md](/editor/props/generators/tree/tree-presets.md).
- The maximum node limit constant: defined in [editor/props/prop-document-file.md](/editor/props/prop-document-file.md).

## How it works
### Initializing the Tree Panel
1. The `TreePanel` component receives a required `TreeRecipe` via the `recipe` input.
2. It initializes internal state using `signal` for `picked` (the index of the currently selected node).
3. Computed signals derive the `selected` node index and the actual `node` object based on the `recipe().nodes`.

### Adding a Node
1. Call `protected add(kind: 'branch' | 'leaf')`.
2. Check if `this.full()` (i.e., `recipe().nodes.length >= MAX_TREE_NODES`) is true; if so, exit.
3. Determine the next index `at` (one after the selected node).
4. Create a new node: `DEFAULT_TWIGS` for 'branch' or a clone of `DEFAULT_LEAVES` for 'leaf'.
5. Create a new array of nodes by splicing the new node into `nodes` at index `at`.
6. Emit the change via `this.changed.emit({ nodes })`.
7. Update the internal selection index: `this.picked.set(at)`.

### Removing a Node
1. Call `protected remove(i: number, e: Event)`.
2. Stop event propagation (`e.stopPropagation()`).
3. If the index `i` is 0, exit.
4. Emit the change by filtering the node at index `i` from `recipe().nodes`.
5. Adjust the internal selection index: if `this.picked() >= i`, set `this.picked.set(Math.max(0, this.picked() - 1))`.

### Setting a Node Value
1. Call `protected setNode(node: TreeNode)`.
2. Create a copy of `recipe().nodes`.
3. Replace the node at `this.selected()` index with the provided `node`.
4. Emit the change via `this.changed.emit({ nodes })`.

### Applying a Preset
1. Call `protected applyPreset(e: Event)`.
2. Read the selected preset ID from the HTML select element.
3. Retrieve the corresponding preset from `this.presets`.
4. If a preset exists, emit the cloned recipe via `this.changed.emit(structuredClone(preset.recipe))`.
5. Reset the selection index: `this.picked.set(0)`.

## Changing it
### Changing the Node Addition Logic
1. Modify `protected add(kind: 'branch' | 'leaf')` to change the default node creation logic (e.g., change `DEFAULT_TWIGS` or `DEFAULT_LEAVES` usage).
2. If the default nodes are changed, ensure consistency with definitions in [editor/props/prop-types.md](/editor/props/prop-types.md).

### Modifying Preset Application
1. Update the structure or content of presets within [editor/props/generators/tree/tree-presets.ts](/editor/props/generators/tree/tree-presets.md).
2. If presets rely on specific node structures, verify that the `TreeNode` structure in [editor/props/prop-types.ts](/editor/props/prop-types.ts) supports the new structure.

### Changing Leaf Shape or Color
1. To change leaf shape, modify `protected setShape(e: Event)` to emit a different `TreeLeafShape` value.
2. To change color, modify `protected setColour(key: TreeColour, e: Event)` to map the input value to a different property key or format.

## Contracts & pitfalls
- The `recipe` input must always be provided; failure to provide it results in runtime errors accessing `this.recipe().nodes`.
- The `picked` index is constrained by `Math.min(this.picked(), this.recipe().nodes.length - 1)` in the `selected` computed property.
- When removing a node, the selection index (`picked`) is adjusted to prevent it from pointing outside the new bounds of the node array.
- Mutations to the tree structure (add, remove, setNode) must always emit a new object via `this.changed.emit({ nodes: [...] })` to trigger reactivity.

## Configuration
No configuration.
