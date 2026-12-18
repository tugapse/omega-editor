# Icon (`app/components/icon/icon.ts`)

This file defines the `Icon` component, which is responsible for rendering a specific icon element based on provided name, size, and state flags.

## Look here to
- How do I change the default icon name displayed by `app-icon`?
- Where do I set the size of the icon rendered by `app-icon`?
- How can I make the `app-icon` component behave as a clickable button?
- How do I control the visual state of the icon using the `isSelected` input?

## Not here
- The actual rendering logic or styling of the icon: located in `./icon.html` and `./icon.scss`.

## How it works
### Component Initialization
1. The `Icon` component is instantiated, receiving default values for `iconName` ('fa-file-invoice-dollar'), `iconSize` (12), `isButton` (false), and `isSelected` (false).
2. The component renders its template defined in `./icon.html`.

## Changing it
### Changing the default icon
1. Modify the default value for the `iconName` input property in `Icon`.

### Changing the default icon size
1. Modify the default value for the `iconSize` input property in `Icon`.

## Contracts & pitfalls
- The component relies on the `iconName` string matching a valid identifier recognized by the underlying icon library referenced in `./icon.html`.
- The component uses `ChangeDetectionStrategy.Eager`, meaning input changes will trigger change detection immediately within this component.

## Configuration
No configuration.
