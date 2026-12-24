# TemplateCard (`src/app/components/home/template-card.ts`)

This component renders a visual card representing a `ProjectTemplate`, displaying its icon, name, and description, and provides a mechanism to fetch its preview image.

## Look here to
- How do I change the default icon displayed if a template ID is not found in `TEMPLATE_ICONS`?
- Where is the logic to fetch the preview image for a template?
- How can I modify the visual styling of the template card components?
- What data structure does `ProjectTemplate` require for this card to render correctly?

## Not here
- Logic for fetching the template preview itself is delegated to `ProjectService` ([../../api/services/project.service.md](/src/app/api/services/project.service.md)).
- The definition of `ProjectTemplate` is located in the API models ([../../api/models/omega-api.models.md](/src/app/api/models/omega-api.models.md)).
- The `Picture` component used for displaying the image is defined in the same directory ([./picture.md](/src/app/components/home/picture.md)).

## How it works
### Rendering the Template Card
1. The `TemplateCard` component receives a required `ProjectTemplate` via the `template` input.
2. The `icon()` computed property looks up the template's ID in `TEMPLATE_ICONS`; if not found, it defaults to `'fa-cube'`.
3. The template's name and description are rendered directly into the HTML template.
4. The `fetch` function is exposed, which calls `this.projects.getTemplatePreview(this.template().id)` via the injected `ProjectService` to return a function capable of fetching the preview.

## Changing it
### Changing the default icon
1. Modify the `TEMPLATE_ICONS` constant in `src/app/components/home/template-card.ts`.
2. If a new default is needed, update the fallback logic within the `icon()` computed property.

### Modifying preview image fetching
1. Update the `fetch` function implementation within `TemplateCard` to call a different method on the injected `ProjectService`.
2. Ensure the new API call signature matches the expected return type for the `fetch` property.

## Contracts & pitfalls
- The `template` input must always be provided, as it is marked as `input.required<ProjectTemplate>()`.
- The `icon()` computed property relies on `TEMPLATE_ICONS` containing keys matching `ProjectTemplate.id`. If an ID is missing, it defaults to `'fa-cube'`.
- The `fetch` function returns a function that executes an API call; consumers must handle the asynchronous nature of this returned function.

## Configuration
No configuration.
