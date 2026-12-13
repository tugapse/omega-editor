# TemplateCard (`src/app/components/home/template-card.ts`)

This component displays a single project template, showing its icon, name, and description, and provides a mechanism to fetch its preview image.

## Look here to
- How to change the default icon displayed if a template ID is not found in `TEMPLATE_ICONS`?
- Where is the logic to fetch the template preview image located?
- How to modify the visual representation (styles) of the template card?
- What input data structure (`ProjectTemplate`) must be provided to this component?

## Not here
- Project data fetching logic: Handled by `ProjectService` ([../../api/services/project.service.md](/src/app/api/services/project.service.md)).
- Template model definition: Defined in `ProjectTemplate` ([../../api/models/omega-api.models.md](/src/app/api/models/omega-api.models.md)).
- Picture rendering: Handled by the child component `Picture` ([./picture.md](/src/app/components/home/picture.md)).

## How it works
### Rendering the Template Card
1. The component receives a required `ProjectTemplate` via the `template` input.
2. The `icon` computed property determines the appropriate Font Awesome class based on `template().id` using `TEMPLATE_ICONS`, defaulting to 'fa-cube'.
3. The `fetch` function is defined to call `this.projects.getTemplatePreview(this.template().id)` via the injected `ProjectService`.
4. The template renders the `app-picture` component, passing the template ID and the `fetch` function.
5. The template displays `template().name` and conditionally displays `template().description` if it exists.

## Changing it
### Changing the default icon
1. Modify the `TEMPLATE_ICONS` constant in `src/app/components/home/template-card.ts`.
2. If a new default icon is needed when no match is found, update the fallback in the `icon` computed property.

### Modifying preview fetching
1. Change the implementation of the `fetch` function within `TemplateCard` to call a different method on the injected `ProjectService`.

## Contracts & pitfalls
- The `template` input must always be provided; failure to do so will cause runtime errors.
- The `icon` computed property relies on `TEMPLATE_ICONS` containing keys matching `ProjectTemplate.id`. If an ID is missing, it defaults to 'fa-cube'.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning updates rely on input changes or explicit change detection triggers.

## Configuration
No configuration.
