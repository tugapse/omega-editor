# GraphNodeView (`src/editor/shader-graph/canvas/graph-node-view.ts`)

This component renders a single node on the shader graph canvas, displaying its header, input/output ports, and any associated compiler problems. It reports user interactions like port presses and node grabbing to the canvas manager.

## Look here to
- How do I display the node's title, especially when it's a 'property' type?
- Where is the logic to determine if a port should show a value hint when it is unlinked?
- Which inputs control the visual state of the node, such as selection or compiler errors?
- How should I trigger an event when a user clicks a node's port to start linking?
- How is the node's height calculated based on its internal definition?

## Not here
- The definition of a node's structure or its available ports: defined in `../model/graph-types`.
- The logic for determining if a node is a preview node: handled by `../nodes/preview-node`.
- The registry lookup for node definitions: handled by `../nodes/node-registry`.
- The specific visual styling of the node: defined in `./graph-node-view.scss`.

## How it works
### Rendering the Node View
1. The `GraphNodeView` component receives a `GraphNode` via the `node` input.
2. It computes the node's display properties (like `title`, `inputs`, `outputs`) using computed properties based on the `node` input and the `NodeRegistry`.
3. The component renders its HTML template, binding positional styles (`left`, `top`, `width`, `height`) to values derived from the `node` input.
4. It emits `grab` when the header is pressed (left click), `portPress` when a port is pressed, and `fold` when a preview node's fold button is pressed.

### Determining Port Display
1. The `view` method is called to generate a `PortView` for each port.
2. It checks `portTypes` to resolve the correct `PortType` for the port.
3. It checks `linkedInputs` to determine if the input port is connected.
4. If an input port is unlinked, not implicit, and not a 'texture' type, it calculates a `hint` string using `formatValue` based on the node's values or the port's default.

## Changing it
### Modifying Node Title Logic
1. Update the logic within the `title` computed property in `GraphNodeView`.
2. If changing how 'property' nodes are named, ensure the logic accessing `this.node().values['name']` is correct.
3. No other files appear to require changes based on this component's internal logic.

### Changing Port Hint Calculation
1. Modify the `view` method in `GraphNodeView`.
2. Adjust the condition `side === 'in' && !linked && !port.implicit && port.type !== 'texture'` to change when a hint is displayed.
3. If the value formatting needs changing, update the usage of `formatValue` from `../properties/value-format`.

## Contracts & pitfalls
- The component relies on `node()` providing a valid `GraphNode` object; if `def` is null, fallback behavior is used.
- The `linkedInputs` input must contain port IDs that correspond to the ports defined in the node's definition for correct linking visualization.
- The `portPress` output emits a `PortPress` structure which the canvas layer must correctly interpret to initiate linking actions.
- The `ChangeDetectionStrategy.OnPush` requires that all inputs (`node`, `selected`, `problem`, `linkedInputs`, `portTypes`) are correctly updated by the parent component to trigger a re-render.

## Configuration
No configuration.
