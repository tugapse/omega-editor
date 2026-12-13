# Modal (`app/components/modal/modal.ts`)

This file defines the Angular component responsible for rendering and managing the modal UI element.

## Look here to
- How to modify the modal's appearance or behavior?
- Where is the localization string access point for the modal?
- How to change the component's change detection strategy?

## Not here
- The specific HTML structure of the modal: defined in `./modal.html`.
- The styling rules for the modal: defined in `./modal.scss`.
- The implementation details of the translation service: located in [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Component Initialization
1. The `Modal` class is instantiated as an Angular component using the `@Component` decorator.
2. The component initializes a private read-only property `tr` by calling `scoped('app.modal')` from the imported `scoped` function, which retrieves localized strings for the 'app.modal' scope.

## Changing it
### Updating Modal Localization
1. Modify the scope string passed to `scoped()` if the localization key changes.
2. Update the `tr` property initialization within the `Modal` class constructor or property declaration.

### Changing Change Detection
1. Modify the `changeDetection` property within the `@Component` decorator to change from `ChangeDetectionStrategy.Eager`.

## Contracts & pitfalls
- The component relies on the `scoped` function from `../../../i18n/i18n` to provide localized strings, which must be correctly configured in the i18n setup.
- The component uses `ChangeDetectionStrategy.Eager`, meaning changes will be detected immediately, which impacts performance if the component becomes complex.

## Configuration
No configuration.
