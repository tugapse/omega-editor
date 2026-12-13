# Icon (`app/components/icon/icon.ts`)

This component renders an icon element using predefined inputs for the icon name, size, and state.

## Look here to
- change the default icon name used by the component
- adjust the default size of the displayed icon
- modify the component's behavior when it is used as a button
- control the component's rendering strategy (e.g., Eager vs. OnPush)

## Not here
- The underlying icon library implementation details (handled in `icon.html` or `icon.scss`).
- Logic for determining the correct icon name based on application state (this component only accepts a string input).

## How it works
### Rendering the Icon
1. The `Icon` component initializes with default values for `iconName` ('fa-file-invoice-dollar'), `iconSize` (12), `isButton` (false), and `isSelected` (false).
2. It renders its template (`./icon.html`) using these input values.
3. The component uses `ChangeDetectionStrategy.Eager`, meaning changes are checked immediately.

## Changing it
### Changing the default icon name
1. Modify the default value assigned to the `iconName` property in `app/components/icon/icon.ts`.

### Changing the default icon size
1. Modify the default value assigned to the `iconSize` property in `app/components/icon/icon.ts`.

## Contracts & pitfalls
- The `iconName` input must correspond to a valid icon string recognized by the underlying template/CSS.
- The component uses `ChangeDetectionStrategy.Eager`, which means performance implications of complex logic inside the component are immediate.

## Configuration
No configuration.
