# DimensionPicker (`app/components/home/dimension-picker.ts`)

This component renders a selection interface allowing the user to choose between '2d' and '3d' game dimensions for a project.

## Look here to
- change the default dimension selected when the component loads
- modify the available dimension options (e.g., add a '1d' option)
- update the display text or icons for the '2d' or '3d' game types
- change how the selection event is emitted when a button is clicked

## Not here
- The definition of `ProjectDimension`: found in [runtime/project-settings.md](/runtime/project-settings.md).
- The internationalization translation functions: provided by [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Rendering the dimension selection
1. The component initializes its `dimensions` array containing hardcoded definitions for '2d' and '3d', using `tr` for localized titles and hints.
2. The template iterates over `dimensions` using `@for`.
3. For each dimension, a `<button>` is rendered, which is visually marked as selected if its `id` matches the value passed into the `selected()` input.
4. Clicking a button triggers the `picked.emit(d.id)` output, passing the selected dimension's ID.

## Changing it
### Adding a new dimension type
1. Add a new entry object to the `protected readonly dimensions` array in `DimensionPicker`.
2. Provide the necessary `id`, `icon`, and functions for `title()` and `hint()` for the new dimension.
3. Update the corresponding translation keys in the i18n configuration if necessary.

## Contracts & pitfalls
- The component assumes `ProjectDimension` values ('2d', '3d') are valid and expected by the consuming parent component.
- The component relies on the `tr` function from `scoped` to provide valid localized strings for titles and hints.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must be driven by input changes or explicit event emissions.

## Configuration
No configuration.
