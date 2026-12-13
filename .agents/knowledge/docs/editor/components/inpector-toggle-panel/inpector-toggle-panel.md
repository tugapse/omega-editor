# InpectorTogglePanel (`editor/components/inpector-toggle-panel/inpector-toggle-panel.ts`)

This component provides a reusable toggle panel interface, allowing parent components to control its visibility state and emit a toggle event.

## Look here to
- How to pass a custom title to the panel component
- Where to set the initial collapsed state of the panel
- How to trigger the panel's toggle action from the template
- What inputs control whether the panel can be collapsed
- How to make the panel align itself to the right side of its container

## Not here
- The visual representation of the panel: defined in `inpector-toggle-panel.html`.
- The icon rendering logic: handled by the `Icon` component ([app/components/icon/icon.md](/app/components/icon/icon.md)).

## How it works
### Initializing the component
1. The `InpectorTogglePanel` component is instantiated, receiving initial state via `@Input()` properties like `title`, `collapsed`, `isAbleToCollapse`, and `isChild`.
2. The component renders using its template (`inpector-toggle-panel.html`) and styling (`inpector-toggle-panel.scss`).

### Toggling the panel state
1. When the `onToggle()` method is called, the internal `collapsed` state is inverted (`this.collapsed = !this.collapsed`).
2. The component emits the new state via the `toggle` `@Output()` event, passing the new boolean value.

## Changing it
### Changing the default title
1. Update the default value for the `title` `@Input()` property in `inpector-toggle-panel.ts`.

### Changing the default collapse behavior
1. Modify the default value of the `collapsed` `@Input()` property in `inpector-toggle-panel.ts`.

## Contracts & pitfalls
- The component relies on the parent component correctly binding to the `toggle` `@Output()` event to react to state changes.
- The `collapsed` state is managed internally but is also exposed via `@Input()`, implying external state synchronization might be necessary if the parent needs to control the state externally.
- The `onToggle()` method mutates the internal `this.collapsed` state before emitting the event.

## Configuration
No configuration.
