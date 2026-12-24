# NodePalette (`src/editor/shader-graph/palette/node-palette.ts`)

This component manages the display, filtering, and selection logic for available nodes within the shader graph palette interface.

## Look here to
- How to change the default size of the palette when it is initialized.
- Where to modify the logic for filtering nodes based on the search query.
- How to control which nodes are available for selection via the `unavailable` input.
- How to adjust the boundary constraints for the palette's height relative to its container area.
- How to trigger the selection of a node via the `pick` output.

## Not here
- The definition of a node type: found in `../nodes/node-definition`.
- The list of all node categories: found in `../nodes/node-registry`.
- The translation strings used for category labels: found in `../shader-graph.i18n`.

## How it works
### Initializing and Sizing
1. The component initializes by measuring its parent container and itself using `ngAfterViewInit`.
2. A `ResizeObserver` is set up to continuously update the internal `area` signal based on parent/element size changes.
3. The `place` computed signal determines the palette's screen position, respecting the bounds of the measured `area` if available.
4. The `maxHeight` computed signal calculates the maximum allowed height, ensuring it does not exceed the area's height minus a fixed offset (12).

### Generating Node Rows
1. The `rows` computed signal iterates over all categories defined in `NODE_CATEGORIES`.
2. For each category, it retrieves all associated nodes from `NodeRegistry.inCategory(category)`.
3. Nodes are filtered to exclude any types present in the `unavailable` input set.
4. Nodes are further filtered based on the current `query` signal, matching against the node label or type.
5. If the query is empty, a category row is added before the nodes for that category.

### User Interaction Flow
1. User input updates the `query` signal via `onInput`, which resets the selection index (`active`) to 0.
2. Key presses are handled by `onKey`:
    - `ArrowDown`/`ArrowUp` updates the `active` index, wrapping around the available nodes.
    - `Enter` retrieves the node corresponding to the `active` index and emits its type via `pick`.
    - `Escape` emits a signal via `close`.

## Changing it
### Adjusting Node Filtering Logic
1. Modify the filtering logic within the `rows` computed signal.
2. If you need to change how the search query interacts with node types, adjust the condition: `r.def.type.includes(q)`.
3. If you need to change which nodes are considered available, modify the check against `this.unavailable()`.

### Changing Palette Positioning Behavior
1. Modify the `place` computed signal to alter how the palette is positioned relative to the `area`.
2. If you want the palette to ignore the container bounds, change the logic inside `place` to always return `{ x: this.x(), y: this.y() }`.

## Contracts & pitfalls
- The component relies on the existence of a DOM element with the template reference variable `search` for input focus in `ngAfterViewInit`.
- The `place` computed signal assumes that if `area` is null, the palette should be placed exactly at the input coordinates (`this.x()`, `this.y()`).
- The `maxHeight` calculation uses a hardcoded fallback height of 352 if `area` is null.
- The `onKey` handler relies on `this.nodes().length` being accurate for correct modulo arithmetic during navigation.

## Configuration
No configuration.
