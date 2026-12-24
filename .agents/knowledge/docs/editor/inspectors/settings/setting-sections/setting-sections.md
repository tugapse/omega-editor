# SettingSections (`editor/inspectors/settings/setting-sections/setting-sections.ts`)

This component is responsible for rendering a collection of setting sections within an inspector view, iterating over provided sections and displaying their constituent fields.

## Look here to
- How to pass in a new set of `SettingSection` data to display in the inspector.
- Where to configure the `mode` for fields that support different operational modes.
- Which component handles the rendering of individual setting rows within a section.

## Not here
- The definition of a `SettingSection` or `SettingField` structure ([../setting-fields.md](/editor/inspectors/settings/setting-sections/setting-fields.md)).
- The logic for translating text strings ([i18n/i18n.md](/i18n/i18n.md)).
- The definition of the `SettingsTarget` enum or object ([../settings-target.md](/editor/inspectors/settings/setting-sections/settings-target.md)).

## How it works
### Rendering the Sections
1. The component receives `sections` (an array of `SettingSection`) and `target` (`SettingsTarget`) via `@Input`.
2. For each `section` in `sections`, the protected method `fieldsOf(section)` is called, which uses `SettingFields.of` to generate an array of `SettingField` objects based on the section's fields, the `target`, and the component's `mode`.
3. The component template renders the structure using the provided `SettingRow` component for each field generated.

## Changing it
### Modifying the input sections
1. Update the data source providing the `sections` array to the `SettingSections` component.
2. Ensure the provided data conforms to the `readonly SettingSection[]` structure.

## Contracts & pitfalls
- The `sections` input must be provided and must be an array of `SettingSection`.
- The `target` input must be provided and must be a `SettingsTarget`.
- The `tr` (Translate) input must be provided to handle localization for the inspector's texts.
- The component relies on `SettingFields.of` to correctly map fields based on `target` and `mode`.

## Configuration
No configuration.
