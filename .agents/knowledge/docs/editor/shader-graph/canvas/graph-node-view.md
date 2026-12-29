# GraphNodeView (`src/editor/shader-graph/canvas/graph-node-view.ts`)

This component renders a single node on the shader graph canvas, displaying its header, input/output ports, and any associated preview information, while reporting user interactions like port presses or node grabs to the canvas controller.

## Look here to
- How to display the node's title, especially when the node definition is missing or is a property node.
- Where to find the calculated list of visible inputs and outputs for a given node.
- How to determine if a node should be rendered as a small reroute dot or a full node.
- What data structure (`PortView`) is used to represent a port as seen by the view.
- How to emit a `PortPress` event when a user clicks a port.

## Not here
- The logic for calculating node dimensions (width/height): handled by `nodeWidth` and `nodeHeight` functions in `./node-layout`.
- The definition of node types or their properties: referenced via `GraphNode` and `NodeRegistry`.
- The logic for link creation and movement: handled by the canvas component that consumes the `grab` and `portPress` outputs.
- The specific structure of the compiler problem: referenced by the `problem` input, which is provided externally.

## How it works
### Rendering the Node View
1. The `GraphNodeView` component receives a `GraphNode` via the `node` input.
2. It computes derived states like `width`, `height`, `title`, `inputs`, and `outputs` based on the `node` input and external definitions via `NodeRegistry.forNode(this.node())`.
3. The template renders the node, applying styles based on computed values like `selected()` or `problem()`.
4. The component exposes outputs (`grab`, `portPress`, `fold`) which are triggered by user interactions handled in methods like `grabHeader`, `press`, and `pressFold`.

### Handling Port Interaction
1. When a user clicks a port, the `press` method checks if the event button is the left mouse button (button 0).
2. If valid, it calls `event.stopPropagation()` and emits a `PortPress` event containing the event, node ID, port ID, and side ('in' or 'out').

## Changing it
### Modifying Port Hint Calculation
1. Locate the `view` method within `GraphNodeView`.
2. Adjust the condition for calculating the `hint` string, specifically the check `side === 'in' && !linked && !port.implicit && !isSampler(port.type)`.
3. If changing the logic, ensure the `formatValue` function in `../properties/value-format` can handle the new data structure being passed to it.

### Changing Node Title Presentation
1. Modify the `title` computed property.
2. Alter the logic inside the `if (!def) return tr(...)` block or the subsequent string concatenation to change how the node label or name is constructed.
3. If changing how property names are extracted, verify the structure of `this.node().values`.

## Contracts & pitfalls
- The component relies on `node()` providing a valid `GraphNode` object; if `node()` is undefined, the component will fall back to using the unknown node label.
- The `linkedInputs` input must contain the correct set of port IDs for the node's inputs to display link indicators correctly.
- The `portTypes` input must correctly map "node:port" strings to `PortType` for the `view` method to assign the correct color via `PORT_COLORS`.
- The `changeDetection: ChangeDetectionStrategy.OnPush` means that any change to the inputs (`node`, `linkedInputs`, etc.) must trigger a re-render; side effects must be managed via outputs.

## Configuration
No configuration.
