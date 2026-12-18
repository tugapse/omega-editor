# LoadingOverlayComponent (`app/components/loading/loading.component.ts`)

This component renders a visual overlay to indicate to the user that an operation is in progress, controlled by a visibility flag and an optional status message.

## Look here to
- How to change the default loading message shown when no message is provided?
- Where is the visibility state (`visible`) controlled for this overlay?
- How to customize the component's appearance or behavior?

## Not here
- The translation mechanism itself: handled by the i18n service ([i18n/i18n.md](/i18n/i18n.md)).
- The HTML structure or styling: defined in `./loading.component.html` and `./loading.component.scss`.

## How it works
### Rendering the Overlay
1. The component initializes, using the `visible` input to determine if it should render.
2. It uses the `message` input, which defaults to the translation retrieved via `scoped('app.loading')` calling `tr('status.loading_message')` from the i18n service.
3. The component renders based on the provided inputs, utilizing its template (`./loading.component.html`).

## Changing it
### Changing the default loading message
1. Modify the translation key `'status.loading_message'` within the localization files referenced by the i18n system.
2. Ensure the `scoped('app.loading')` call correctly resolves the new string in the component's scope.

## Contracts & pitfalls
- The `visible` input must always be provided (`input.required<boolean>()`).
- The component relies on the i18n service (`scoped`) correctly resolving the translation for `'app.loading'`.
- The component uses `ChangeDetectionStrategy.Eager`, meaning changes to inputs will trigger checks immediately.

## Configuration
No configuration.
