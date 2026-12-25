# SpecRow (`editor/inspectors/inspector-spec/spec-row/spec-row.ts`)

This component renders a single field within a generic inspector, handling display elements like sections, paragraphs, or controls based on the provided `InspectorRow` and `SettingsTarget`.

## Look here to
- How to modify the rendering of a single inspector field in the editor.
- Where to inject a `SettingsTarget` to define what a ranged field controls.
- How to change the default text translation behavior for spec row elements.

## Not here
- The definition of the `InspectorRow` structure: see [editor/inspectors/inspector-spec/inspector-layout.md](/editor/inspectors/inspector-spec/inspector-layout.md).
- The implementation details of the `SettingsTarget` object: see [editor/inspectors/inspector-spec/settings-target.md](/editor/inspectors/inspector-spec/settings-target.md).
- The translation service implementation: see [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Rendering the Spec Row
1. The `SpecRow` component receives an `InspectorRow` via the `row` input, which is required.
2. It optionally receives a `SettingsTarget` via the `target` input.
3. The component renders its template (`spec-row.html`), utilizing the `SettingRow` component for rendering the field content, which adapts based on whether a `target` is present (indicating a ranged field/slider).

## Changing it
### Adjusting the default text translation
1. Modify the `asWritten` constant function in `spec-row.ts`.
2. Change the implementation of `asWritten` to use a different translation strategy or logic.

## Contracts & pitfalls
- The `row` input must always be provided (`required: true`).
- If `target` is omitted, the component assumes the field is a content control rather than a slider/ranged field.
- The component relies on `SettingRow` to correctly interpret the structure provided by `InspectorRow`.

## Configuration
No configuration.
