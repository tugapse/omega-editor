# NotFoundComponent (`app/components/not-found/not-found.component.ts`)

This file defines the `NotFoundComponent`, which is responsible for displaying the user interface when the application attempts to load a route that does not exist (a 404 page).

## Look here to
- How do I modify the content or styling of the 404 page?
- Where is the translation string for the "Not Found" message accessed?
- How can I change the component's rendering strategy?
- What components are required for this page to display correctly?

## Not here
- Routing logic for handling the 404 state: handled by the router, not this component.
- Definition of the translation scope: managed by the i18n system ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Component Initialization
1. The `NotFoundComponent` is instantiated.
2. The constructor runs, initializing the component instance.
3. The component uses the pre-scoped translation object `tr` to access localized strings.
4. The component renders its template (`./not-found.component.html`), which utilizes `RouterLink` for navigation and includes `BackgroundVisualizationComponent`.

## Changing it
### Updating the 404 Message Text
1. Modify the string content within the template file `./not-found.component.html`.
2. If the message needs to be localized, update the corresponding key within the translation scope defined in `app.not_found` (via the i18n system).

### Changing the Visual Background
1. Modify the styling or props passed to `BackgroundVisualizationComponent` within the template `./not-found.component.html`.

## Contracts & pitfalls
- The component relies on the existence and correct setup of the `BackgroundVisualizationComponent` within its imports.
- The component uses `ChangeDetectionStrategy.Eager`, meaning UI updates will be immediate and should not rely on Zone-based change detection timing.
- The translation string `tr` must be correctly scoped via `scoped('app.not_found')` to function.

## Configuration
No configuration.
