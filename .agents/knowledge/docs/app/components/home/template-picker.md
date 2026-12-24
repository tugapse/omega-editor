# TemplatePicker (`src/app/components/home/template-picker.ts`)

This component renders a collection of project templates, grouping them into starting points and examples, and handles user selection via clicks or double-clicks.

## Look here to
- How to structure the display logic for 'example' vs 'starting_points' template groups?
- Where to hook into the template selection process (single click vs double click)?
- How to pass the list of `ProjectTemplate` objects into this component?
- What controls the display of the 'examples' section hint text?

## Not here
- The definition of a `ProjectTemplate` object: defined in [../../api/models/omega-api.models](/api/models/omega-api.models.md).
- The translation keys used for titles and hints: managed by [i18n/i18n.ts](/i18n/i18n.md).
- The rendering of individual template cards: handled by <app-template-card> in [./template-card.md](/app/components/home/template-card.md).

## How it works
### Rendering Template Groups
1. The component computes the structure using `groups = computed(() => TemplateGroups.of(this.templates()))`.
2. It iterates over the resulting `groups` using `@for`.
3. If `group.category` is 'example', it renders the 'examples' section, displaying a title and hint, and renders the cards using `<ng-container *ngTemplateOutlet="cards; context: { $implicit: group.templates }">`.
4. Otherwise (if not 'example'), it checks if `group.templates.length > 1` to conditionally show the 'starting_points' title, and then renders the cards.
5. The template itself defines a local template `#cards` which iterates over the provided `templates` array for the current group, rendering a `<button>` for each template.
6. Clicking the button emits the template ID via `picked.emit(t.id)`, and double-clicking emits via `confirmed.emit(t.id)`.

## Changing it
### Modifying the template grouping logic
1. Modify the logic inside `groups = computed(() => TemplateGroups.of(this.templates()))` if the grouping mechanism needs alteration.
2. Update the template structure (`@for` block) if the display conditions for 'example' vs 'starting_points' change.
3. Ensure the `TemplateGroups` class handles the new grouping logic correctly.

### Changing selection behavior
1. Modify the template's button binding: change `(click)="picked.emit(t.id)"` or `(dblclick)="confirmed.emit(t.id)"` to alter how selection events are emitted.

## Contracts & pitfalls
- The input `templates` must be an array of `ProjectTemplate` objects.
- The component relies on `TemplateGroups.of()` correctly interpreting the input `templates` to define categories ('example' vs others).
- Selection events (`picked` and `confirmed`) emit the template ID (`string`).
- The component uses `ChangeDetectionStrategy.OnPush`, meaning external state changes must trigger Angular change detection for updates to reflect.

## Configuration
No configuration.
