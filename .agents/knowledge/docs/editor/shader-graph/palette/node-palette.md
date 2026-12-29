# NodePalette (`editor/shader-graph/palette/node-palette.ts`)

This component manages the display, filtering, and selection logic for available nodes within the shader graph palette interface.

## Look here to
- How to change the initial size or positioning of the palette when it opens.
- Where to modify the filtering logic when a user types into the search input.
- How to register or unregister nodes to affect what appears in the palette.
- How to handle the palette closing via the Escape key.
- How to adjust the maximum height constraint based on the containing area.

## Not here
- The definition of individual nodes: found in `../nodes/node-definition`.
- The list of all available node categories: found in `../nodes/node-registry` (NODE_CATEGORIES).
- The specific logic for searching nodes: found in `./palette-search`.
- The internationalization strings used for category labels: found in `../shader-graph.i18n` (tr).

## How it works
### Initializing and Sizing
1. The component initializes by measuring its parent container and itself using `ngAfterViewInit`.
2. A `ResizeObserver` is set up to continuously update the `area` signal if the parent or the palette element resizes.
3. The `place` computed property determines the absolute screen coordinates for the palette, respecting the bounds of the `area` if available.
4. The `maxHeight` computed property calculates the maximum allowed height for the palette, ensuring it does not exceed the area's height minus a fixed offset.

### Displaying Nodes
1. The `rows` computed property determines the content displayed.
2. If the `query` signal is non-empty, it calls `searchNodes` on all registered nodes, filtering the results based on the input text.
3. If the `query` is empty, it iterates through `NODE_CATEGORIES`, listing categories first, followed by all available nodes within that category (unless they are in the `unavailable` set).
4. The `nodes` computed property filters the `rows` to only return entries where `kind` is 'node'.

### User Interaction Flow
1. User input into the search field updates the `query` signal via `onInput`, resetting the selection to the first item (`active.set(0)`).
2. Keyboard events are captured by `onKey`:
    - Arrow keys adjust the `active` index within the list of nodes.
    - Pressing 'Enter' emits the `pick` output containing the `type` of the currently active node's definition (`row.def.type`).
    - Pressing 'Escape' emits the `close` output.

## Changing it
### Modifying Node Availability
1. Update the `unavailable` input set passed to the component instance.
2. Ensure the calling code correctly populates this set with node types that should be hidden.

### Changing Node Display Order
1. Modify the structure of `NODE_CATEGORIES` in `../nodes/node-registry`.
2. If custom ordering is needed beyond category grouping, modify the logic inside the `rows` computed property.

## Contracts & pitfalls
- The palette relies on the parent element providing a valid DOM structure for `ResizeObserver` to function correctly.
- The `place` computed property assumes that if `area` is null, the palette should be positioned exactly at `(this.x(), this.y())` without boundary checking.
- The `onKey` handler assumes that `this.nodes()` will contain at least one element if navigation keys are pressed, otherwise, it handles the modulo arithmetic safely.
- The component relies on `NodeRegistry.inCategory(category)` returning definitions that match the expected structure for `NodeDef`.

## Configuration
No configuration.
