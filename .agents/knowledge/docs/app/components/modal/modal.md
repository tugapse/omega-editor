# Modal (`app/components/modal/modal.ts`)

This component is responsible for rendering the modal dialog overlay structure within the application.

## Look here to
- How to change the modal's styling or template structure
- Where to access localized strings specific to the modal component
- How to configure the modal component's rendering behavior

## Not here
- The full list of available internationalization scopes: see [i18n/i18n.md](/i18n/i18n.md).
- Logic for opening or closing the modal: this component only handles rendering.

## How it works
### Rendering the Modal
1. The `Modal` class is instantiated, which utilizes the `scoped` function from `../../../i18n/i18n` to create a translation object `tr` scoped to 'app.modal'.
2. The component renders using the template defined in `./modal.html` and applies styles from `./modal.scss`.

## Changing it
### Modifying Modal Appearance
1. Update the structure or content within `./modal.html`.
2. Adjust visual presentation by modifying `./modal.scss`.

## Contracts & pitfalls
- The component relies on the `scoped` function from `../../../i18n/i18n` to provide the translation object `tr`.
- The component uses `ChangeDetectionStrategy.Eager`, meaning changes will be detected immediately.

## Configuration
No configuration.
