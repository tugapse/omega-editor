# InpectorTogglePanel (`editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.ts`)

This component is responsible for providing a UI element that allows users to toggle the visibility state of an inspector panel.

## Look here to
- How to change the default title displayed on the toggle panel
- Where to modify the logic that prevents a panel from being collapsed
- How to trigger an external action when the panel's collapsed state changes
- How to control the alignment of the toggle panel element
- What inputs determine if this panel should behave as a child element

## Not here
- The visual representation of the panel toggle: defined in `./inpector-toggle-panel.html`
- The implementation of the Icon component: defined in [app/components/icon/icon.md](/app/components/icon/icon.md)

## How it works
### Toggling the Panel State
1. The user interacts with the component, triggering the `onToggle()` method.
2. `onToggle()` inverts the current `collapsed` state (`this.collapsed = !this.collapsed`).
3. `onToggle()` emits the new boolean state via the `toggle` output event (`this.toggle.emit(this.collapsed)`).

## Changing it
### Changing the default title
1. Modify the default value for the `title` input property in `InpectorTogglePanel`.

### Changing the collapse permission logic
1. Adjust the logic controlling the `isAbleToCollapse` input to determine if the toggle action is permitted.

### Modifying the toggle event emission
1. Change the logic inside `onToggle()` to emit a different value or trigger different side effects when the state changes.

## Contracts & pitfalls
- The `onToggle()` method directly modifies the internal `collapsed` state before emitting the event.
- The component relies on the `Icon` component being available for rendering within its template.

## Configuration
No configuration.
