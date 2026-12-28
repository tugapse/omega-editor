# SharedNodePalette (`src/editor/node-graph/canvas/node-palette.ts`)

This component renders a searchable, positionable popup list of available nodes to add to the canvas, managing filtering, navigation, and selection.

## Look here to
- How to adjust the visual positioning of the node palette based on canvas coordinates?
- Where to modify the logic for filtering the available nodes based on user input in the search field?
- How to change the default size constraints or the maximum height calculation for the palette?
- Where is the logic to emit the selected node's type upon pressing Enter?
- How to handle the closing of the palette when the Escape key is pressed?

## Not here
- The definition of a single node type or its metadata: defined in `PaletteEntry`.
- The geometry calculation for positioning: handled by `Place` and `placeInside` from `./geometry`.
- The internationalization strings used for labels: accessed via `tr` from `../node-graph.i18n`.

## How it works
### Initializing and Sizing
1. The component initializes by calling `ngAfterViewInit`, which measures the parent element and the palette element itself to set the initial `area` signal.
2. A `ResizeObserver` is attached to both the host element and its parent to continuously update the `area` signal if the container size changes.
3. The search input element is focused programmatically.

### Filtering and Rendering Rows
1. The `rows` computed property filters the required `entries` based on the current `query` signal (case-insensitive check against label, type, or categoryLabel).
2. If a query exists, the result is a list of node entries.
3. If no query exists, the entries are iterated, grouping them by `category` to insert category headers (`{ kind: 'category', label: entry.categoryLabel }`) before each node entry.
4. The `nodes` computed property filters the `rows` to expose only the node entries.

### User Interaction Flow
1. When the user types in the search input, `onInput` updates the `query` signal and resets the `active` index to 0.
2. Key events are handled by `onKey`:
    - ArrowDown/ArrowUp updates the `active` index, wrapping around the available nodes.
    - Enter triggers `pick.emit(row.entry.type)` using the node at the current `active` index.
    - Escape triggers `close.emit()`.

## Changing it
### Adjusting Node Filtering Logic
1. Modify the filtering condition within the `rows` computed property, specifically the line checking `e.label.toLowerCase().includes(q) || e.type.toLowerCase().includes(q) || e.categoryLabel.toLowerCase().includes(q)`.
2. If filtering needs to be more complex, ensure the `PaletteEntry` interface is updated if new searchable fields are required.

### Changing Default Size
1. Update the initial value of the `size` signal in the class definition: `private readonly size = signal({ width: 220, height: 340 });`.

## Contracts & pitfalls
- The component relies on the parent element providing a valid DOM structure for `ResizeObserver` to function correctly.
- The `entries` input must be provided (`input.required`) and must contain all nodes intended for display.
- The `place()` computed property assumes that if `area` is null, the palette should default to positioning using only the input `x` and `y` coordinates.
- The `onKey` logic assumes that if `nodes()` is empty, navigation keys (ArrowUp/ArrowDown) should not cause an error, which is handled by the modulo arithmetic.

## Configuration
No configuration.
