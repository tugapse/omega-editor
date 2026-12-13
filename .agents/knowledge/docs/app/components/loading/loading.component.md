# LoadingOverlayComponent (`app/components/loading/loading.component.ts`)

This component displays a loading overlay UI, controlled by an input boolean, and can optionally display a localized status message.

## Look here to
- How to control the visibility of the loading overlay component
- How to pass a custom loading message to the `LoadingOverlayComponent`
- Where to find the default loading message string used by the component

## Not here
- The implementation details of internationalization lookups ([i18n/i18n.md](/i18n/i18n.md)).
- The HTML template structure ([./loading.component.html](/app/components/loading/loading.component.html)).
- The styling rules ([./loading.component.scss](/app/components/loading/loading.component.scss)).

## How it works
### Rendering the Loading Overlay
1. The component renders based on the `visible` input.
2. If `visible` is true, the component displays its template, using the provided `message` input (which defaults to the localized string `tr('status.loading_message')`) to populate the UI.

## Changing it
### Changing the default loading message
1. Modify the translation key `'status.loading_message'` within the localization files managed by the i18n system ([i18n/i18n.md](/i18n/i18n.md)).
2. Ensure the `LoadingOverlayComponent` is instantiated with the desired message if the default is insufficient.

## Contracts & pitfalls
- The `visible` input must be provided (`input.required<boolean>()`); failure to provide it will cause runtime errors.
- The component relies on the `scoped` function from `../../../i18n/i18n` to resolve default messages.

## Configuration
No configuration.
