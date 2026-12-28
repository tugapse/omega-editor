# Post-Process Fields (`src/editor/inspectors/post-process-inspector/post-process-fields.ts`)

This file defines the structure and configuration fields for displaying post-processing effects and lens effects within an inspector panel.

## Look here to
- Define a new post-process effect section (e.g., adding a new effect to `POST_SECTIONS`).
- Modify the input parameters (like intensity or radius) for existing effects like `occlusion` or `bloom`.
- Change the visibility logic for fields based on whether a volume is global or if a specific effect is enabled.
- Add a new lens effect section to the `LENS_SECTIONS` array.

## Not here
- The definition of the underlying setting types (`amount`, `color`, `number`, `toggle`) is in `../settings/setting-fields`.
- The structure of the settings target object (`SettingsTarget`) is defined in `../settings/settings-target`.

## How it works
### Defining Post-Process Sections
1. The code initializes helper functions (`on` and `inBox`) to check the enabled state of specific effects or if a volume is not global.
2. The `POST_SECTIONS` array is constructed, where each element is a `SettingSection` defining a group of fields for a post-process effect.
3. Fields within each section use conditional logic (`{ when: ... }`) to determine visibility based on the state of the volume or the effect's enabled toggle.

### Defining Lens Sections
1. The `LENS_SECTIONS` array is constructed, defining sections for lens-related effects.
2. Fields within these sections similarly use conditional logic (`{ when: ... }`) to control visibility based on the effect's enabled state.

## Changing it
### Adding a new Post-Process Effect
1. Define the new effect's toggle and associated settings fields using `toggle`, `number`, `color`, etc.
2. Create a new `SettingSection` object containing these fields.
3. Append the new section to the `POST_SECTIONS` array.
4. If the new effect requires a specific state check, define a corresponding `on` helper function and use it in the `when` clause.

### Modifying an existing effect's parameters
1. Locate the relevant section in `POST_SECTIONS` or `LENS_SECTIONS` (e.g., the `grading` section).
2. Adjust the constraints (min/max values, step size) or the field type of the target parameter (e.g., changing a `number` to a `color` field).

## Contracts & pitfalls
- Field visibility is strictly controlled by the `when` predicate, which relies on the `SettingsTarget` object having the expected keys (e.g., `occlusion.enabled`).
- The `inBox` helper ensures that the 'blend' field is only visible if the volume is not marked as global (`!volume.get('isGlobal')`).
- The `POST_SECTIONS` and `LENS_SECTIONS` arrays are the definitive sources for UI structure; modifying them directly affects the inspector layout.

## Configuration
No configuration.
