# SharedGraphNodeView (`src/editor/node-graph/canvas/graph-node-view.ts`)

This component renders a generic node card on the graph canvas, displaying its geometry, title, category, and interactive input/output ports.

## Look here to
- How to change the visual representation of the node card's geometry or styling.
- Where to emit an event when a user presses a specific port on the node.
- How to capture a drag action originating from the node's header area.
- What data structure (`CanvasNodeView`) defines the visual state of a node.

## Not here
- The definition of the node's underlying logic or behavior (this is purely the view).
- The specific implementation details of the geometry constants (`HEADER_HEIGHT`, `NODE_WIDTH`, `ROW_HEIGHT`) which are imported from `./geometry`.
- The definition of the `PointerEvent` type, which is used in outputs.

## How it works
### Rendering the Node View
1. The component receives a `CanvasNodeView` via the `view` input, which dictates its position (`x`, `y`), size (`width`, `height`), and content (`title`, `category`, `problem`).
2. The component's host bindings apply these view properties directly to CSS styles and attributes (e.g., `[style.left.px]`, `[class.selected]`).
3. The component renders inputs (left) and outputs (right) based on the `inputs` and `outputs` arrays within the `view` input.
4. User interaction triggers outputs: `portPress` is emitted when `press()` is called on a port, and `grab` is emitted when `grabHeader()` is called on the header.

## Changing it
### Adjusting Node Styling or Geometry
1. Modify the host bindings in `@Component` decorator to change how `view().x`, `view().width`, etc., map to CSS properties.
2. If geometry constants need adjustment, modify `./geometry` (referenced via `NODE_WIDTH`, etc.).

### Modifying Port Interaction Logic
1. Change the logic inside `protected press()` to alter how `portPress` is emitted, potentially filtering based on `event.button` or changing the emitted `PortPress` structure.
2. Change the logic inside `protected grabHeader()` to alter when the `grab` event is emitted.

## Contracts & pitfalls
- The component relies on the `view` input strictly conforming to `CanvasNodeView`, especially providing valid `id`, `x`, `y`, `width`, and `height`.
- The `press` method explicitly ignores any pointer press that is not the primary button (`event.button !== 0`).
- The `grabHeader` method explicitly ignores any pointer press that is not the primary button (`event.button !== 0`).
- The component uses `ChangeDetectionStrategy.OnPush`, meaning updates must be driven explicitly via input changes or output emissions.

## Configuration
No configuration.
