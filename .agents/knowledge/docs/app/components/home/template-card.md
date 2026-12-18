# TemplateCard (`app/components/home/template-card.ts`)

This component renders a visual card representing a `ProjectTemplate`, displaying its icon, name, and description, and provides a mechanism to fetch its preview image.

## Look here to
- How do I change the default icon if a template ID is not in `TEMPLATE_ICONS`?
- Where is the logic to fetch the preview image for a template card?
- How can I modify the visual appearance (CSS) of the `TemplateCard`?
- What data structure must I pass into `TemplateCard` via the `template` input?

## Not here
- The definition of `ProjectTemplate` data structure: see `../../api/models/omega-api.models`.
- The implementation of the API call to get a template preview: see `../../api/services/project.service`.
- The definition of the `Picture` component: see `./picture`.

## How it works
### Rendering the Template Card
1. The `TemplateCard` component receives a required `ProjectTemplate` object via the `template` input.
2. The `icon` computed property looks up the template's ID in `TEMPLATE_ICONS` to determine the appropriate Font Awesome class, defaulting to `'fa-cube'` if the ID is missing.
3. The template HTML renders the `app-picture` component, passing the template ID to its `key` and setting the `version` based on whether `template().preview` is truthy.
4. The `fetch` function, which is bound to `app-picture`, is created by calling `this.projects.getTemplatePreview(this.template().id)`, returning a function that executes the API call.
5. The card displays the `template().name` and conditionally displays `template().description` if it exists.

## Changing it
### Adding a new template icon mapping
1. Locate the `TEMPLATE_ICONS` constant in `app/components/home/template-card.ts`.
2. Add a new key-value pair mapping the new template ID string to its desired Font Awesome class name.

### Changing the preview image fetching mechanism
1. Modify the `fetch` function definition within `TemplateCard`.
2. Update the call to `this.projects.getTemplatePreview(this.template().id)` to use a different service method or parameters.

## Contracts & pitfalls
- The `template` input must always be provided; otherwise, the component will fail.
- The `icon` computed property defaults to `'fa-cube'` if the template ID is not present in `TEMPLATE_ICONS`.
- The `app-picture` component expects the `fetch` property to be a function that returns a `Promise<any>`.

## Configuration
No configuration.
