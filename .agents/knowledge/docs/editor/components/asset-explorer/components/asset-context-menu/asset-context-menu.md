# AssetContextMenuComponent (`editor/components/asset-explorer/components/asset-context-menu/asset-context-menu.ts`)

This component renders a context menu positioned at specific coordinates, handling user interaction to allow selection of an action.

## Look here to
- How to ensure the context menu stays within the bounds of its container?
- Where is the logic for closing the menu when clicking outside or pressing Escape?
- How do I pass a list of available actions to the menu?
- What is the required structure for a `MenuAction` item?

## Not here
- The definition of the `MenuAction` interface is used here but is not defined in this file.
- The visual styling and HTML structure are defined in `./asset-context-menu.html` and `./asset-context-menu.scss`.

## How it works
### Initialization and Positioning
1. The component initializes by accessing its host element (`this.el`).
2. In `ngAfterViewInit`, it calculates the maximum allowed coordinates (`maxX`, `maxY`) based on the container's dimensions.
3. It sets the internal position signal (`this.pos`) to the provided `x` and `y` inputs, clamped within the calculated bounds (minimum 4px).

### Closing the Menu
1. The `onOutside` host listener detects a `document:mousedown`. If the event target is outside the component's element, it emits the `closed` output.
2. The `onEscape` host listener detects a `document:keydown.escape` and emits the `closed` output.

### Picking an Action
1. The `pick` method is called when an action is selected. It stops event propagation and checks if the action is disabled; if not, it emits the action's `id` via the `picked` output.

## Changing it
### Adjusting Menu Positioning Logic
1. Modify the calculation within `ngAfterViewInit` to change how `maxX` or `maxY` are determined (e.g., changing the offset from 4 to another value).
2. Update the clamping logic in `this.pos.set` if the boundary rules change.

### Modifying Menu Closing Behavior
1. Change the condition in `onOutside` to alter what constitutes "outside" the component's bounds.
2. Remove or modify the `onEscape` listener if Escape key closing is no longer desired.

## Contracts & pitfalls
- The component requires `x` and `y` inputs to be provided, as they are marked as required.
- The component relies on `this.el.nativeElement.offsetParent` existing and being an `HTMLElement` to correctly calculate container bounds.
- The `pick` method must ensure that the `MenuAction` passed to it has a valid `id` if the `picked` output is expected to receive a meaningful value.

## Configuration
No configuration.
