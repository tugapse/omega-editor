# TemplatePicker (`app/components/home/template-picker.ts`)

This component renders a collection of project templates, organizing them into groups of starting points and examples, and emits events when a template is selected or confirmed.

## Look here to
- How to change the grouping logic for templates displayed in the picker
- Where to modify the template display structure (e.g., adding new card types)
- How to trigger the `picked` or `confirmed` events from within the component
- What data structure `ProjectTemplate` must adhere to for proper rendering

## Not here
- The definition of `ProjectTemplate` models: defined in `../../api/models/omega-api.models`.
- The implementation of internationalization lookups: handled by `../../../i18n/i18n`.
- The rendering logic for individual templates: handled by `<app-template-card>`.

## How it works
### Rendering Template Groups
1. The component receives `templates` via the `templates` input.
2. The `groups` computed property calls `TemplateGroups.of(this.templates())` to structure the flat list of templates into groups.
3. The template renders a loop over these groups (`@for (group of groups()...)`).
4. Inside the loop, it conditionally displays a header based on whether the group category is 'example' or not, using the translated string from `tr`.
5. A nested loop iterates over `group.templates` to render a `<app-template-card>` for each template.
6. Clicking the button associated with a template emits the template's ID via the `picked` output.
7. Double-clicking the button associated with a template emits the template's ID via the `confirmed` output.

## Changing it
### Modifying Template Grouping Logic
1. Modify the implementation within `TemplateGroups.of` (if it were accessible or if the logic were in this file) to change how `ProjectTemplate[]` is categorized.
2. Update the conditional rendering logic within the template if the category names ('example', 'starting_points') change.

### Changing Event Emission Behavior
1. If the selection logic needs to change (e.g., only emit on single click), modify the `(click)` or `(dblclick)` binding on the template button element in the template string.

## Contracts & pitfalls
- The `templates` input must be provided and must be an array of `ProjectTemplate` objects.
- The `TemplateGroups.of` function relies on the structure of `ProjectTemplate` to correctly categorize templates.
- The component relies on the `TemplateCard` component to correctly render the data passed via the `template` input binding.

## Configuration
No configuration.
