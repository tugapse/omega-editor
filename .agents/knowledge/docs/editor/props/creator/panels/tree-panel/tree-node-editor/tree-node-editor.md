# TreeNodeEditor (`src/editor/props/creator/panels/tree-panel/tree-node-editor/tree-node-editor.ts`)

This component renders the editable properties (sliders and curves) for a specific type of tree node (`TreeNode`) within the property creator panel.

## Look here to
- How to change the default range or formatting for a specific property like 'radius' or 'angle' for a 'branch' node.
- Where to modify the list of available properties for a 'trunk' node.
- How to handle changes to a node's properties, including numeric inputs and curve data.
- How to display the current value of a property formatted as percentage or degrees.

## Not here
- The definition or structure of a `TreeNode`: see [editor/props/prop-types.md](/editor/props/prop-types.md).
- The implementation details of the curve editor itself: see [editor/shared/curve-editor/curve-editor.md](/editor/shared/curve-editor/curve-editor.md).
- The logic for toggling inspector panels: see [editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md](/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md).

## How it works
### Rendering Node Properties
1. `TreeNodeEditor` receives a required `node` input (`TreeNode`).
2. It computes the relevant `sliders` configuration based on `this.node().kind` using the internal `SLIDERS` map.
3. The component renders UI elements (using `tree-node-editor.html`) that bind to these sliders.
4. When a slider input changes, `protected set(key: string, e: Event)` is called, which parses the value and emits the updated `TreeNode` via the `changed` output.
5. If a curve input changes, `protected setCurve(...)` is called, which emits the updated `TreeNode` via the `changed` output.

### Displaying Property Values
1. `protected shown(s: NodeSlider)` retrieves the current value using `this.value(s.key)`.
2. It applies formatting based on `s.format`: rounding to percentage string, rounding to degrees string, or using `toFixed(s.format)` for decimal precision.

## Changing it
### Adjusting Slider Defaults
1. Modify the `SLIDERS` constant object to change the `min`, `max`, `step`, or `format` for a specific `key` within a specific `TreeNode['kind']` array (e.g., changing `radius` limits for `trunk`).
2. If a new property type is needed, add a new entry to the relevant array in `SLIDERS`.

### Adding a New Node Kind
1. Define the new node kind in `TreeNode` (in [editor/props/prop-types.md](/editor/props/prop-types.md)).
2. Add a new entry to the `SLIDERS` record, mapping the new kind to an array of `NodeSlider` definitions.

## Contracts & pitfalls
- The input `node` must conform to `TreeNode`, which is expected to contain properties that match the `key`s defined in `SLIDERS`.
- The `protected value(key: string)` assumes that the `node` object can be cast to `Record<string, number>` to access property values by string key.
- The `protected set` method relies on the input event target being an `HTMLInputElement` and successfully parsing its value as a finite number.
- The component relies on the `tr` utility function (from `../../../prop-creator.utils`) to resolve localized labels and hints.

## Configuration
No configuration.
