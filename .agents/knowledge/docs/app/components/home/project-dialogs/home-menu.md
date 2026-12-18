# HomeMenu (`src/app/components/home/project-dialogs/home-menu.ts`)

This component renders a fixed, context-sensitive menu containing a list of selectable items, handling positioning, selection, and automatic dismissal.

## Look here to
- How to change the visual appearance or styling of the menu items or separator lines.
- Where to adjust the logic for calculating the safe `left` or `top` position of the menu based on viewport constraints.
- How to modify the behavior when a user clicks outside the menu or presses Escape to dismiss it.
- How to define or change the structure of the items displayed in the menu using `HomeMenuItem`.

## Not here
- The definition of the `HomeMenuItem` interface itself (though it is used here).
- The logic for determining *when* this menu should be displayed (this component only handles display and interaction).

## How it works
### Rendering the Menu
1. The component renders a `div` with class `menu` positioned using `left()` and `top()`.
2. It iterates over the `items()` input array, rendering a `<button>` for each `HomeMenuItem`.
3. If `item.separated` is true, a separator `div` is rendered before the button.
4. Clicking a button calls `pick(item, $event)`, which stops propagation, emits the item's ID via `picked`, and emits `closed`.

### Handling Dismissal
1. The `@HostListener('document:mousedown')` checks if the click target is outside the component's host element; if so, it emits `closed`.
2. The `@HostListener('document:keydown.escape')` emits `closed` when the Escape key is pressed.
3. The `@HostListener('window:blur')` and `@HostListener('window:resize')` both emit `closed` when the window loses focus or resizes.

## Changing it
### Adjusting Menu Positioning Logic
1. Modify the `left()` method to change the boundary checks or offsets used for horizontal placement.
2. Modify the `top()` method to change the height calculation (`items().length * 32 + 12`) or vertical boundary checks.
3. Ensure the `items()` input is provided when using the component.

### Modifying Item Selection Behavior
1. Change the logic inside `pick(item: HomeMenuItem, event: MouseEvent)` to emit different events or perform side effects instead of just emitting `picked` and `closed`.
2. Update the template binding for the button's click handler if custom logic is needed beyond calling `pick`.

## Contracts & pitfalls
- The `items()` input must be provided and must conform to the `HomeMenuItem` structure.
- The menu's position is constrained by `window.innerWidth` and `window.innerHeight` calculations within `left()` and `top()`.
- The component relies on the host element existing to correctly implement the `onOutside` listener.
- The menu automatically closes on mouse down outside, Escape key press, or window blur/resize.

## Configuration
No configuration.
