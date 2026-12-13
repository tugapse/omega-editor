# NotFoundComponent (app/components/not-found/not-found.component.ts)

This component displays a custom "Not Found" page for the application when a requested route does not match any defined path.

## Look here to
- Change the template or styling of the 404 page.
- Modify the internationalization keys used on the not-found page.
- Update the components loaded on the not-found page, such as the background visualization.
- Adjust the change detection strategy for this component.

## Not here
- Routing logic for determining if a path is missing: handled by the router configuration.
- The definition of the internationalization scope: found in [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Rendering the Not Found Page
1. The `NotFoundComponent` is instantiated, utilizing the `scoped('app.not_found')` translation object (`tr`).
2. The component renders its structure defined in `not-found.component.html`, which includes a `RouterLink` for navigation and the `BackgroundVisualizationComponent`.
3. Change detection runs eagerly due to `ChangeDetectionStrategy.Eager`.

## Changing it
### Changing the 404 Visuals
1. Modify the content within `not-found.component.html`.
2. Adjust styling rules in `not-found.component.scss`.

### Changing the Translation Keys
1. Update the string keys referenced by `tr` in `not-found.component.ts` to match new keys in the i18n system.
2. Ensure the corresponding translations are present in the i18n source files.

## Contracts & pitfalls
- The component relies on the existence of `BackgroundVisualizationComponent` being available in the imports array.
- The component uses `ChangeDetectionStrategy.Eager`, meaning changes will be detected immediately, which may impact performance if the component grows complex.

## Configuration
No configuration.
