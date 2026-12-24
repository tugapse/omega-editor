# Sprite Shape Fields (`editor/inspectors/sprite-shape-inspector/sprite-shape-fields.ts`)

This file defines the structured field configurations (`SettingSection`) used to display and configure the properties of a sprite shape inspector panel.

## Look here to
- Define a new configuration section for the sprite shape inspector
- Modify the input fields for outline properties like 'smooth' or 'smooth_steps'
- Change the default values or hints for fill scale or edge width
- Add a new sorting option to the sprite shape inspector
- Update the structure of the 'pixel_art' or 'lit' toggles

## Not here
- The actual logic for how the sprite shape is rendered or calculated
- The definitions for the individual field types like `toggle`, `number`, or `color` (found in `../settings/setting-fields`)
- The definition of the sorting fields themselves (found in `../sprite-inspector/sorting-fields`)

## How it works
### Defining SHAPE_OUTLINE_FIELDS
The `SHAPE_OUTLINE_FIELDS` section is constructed by listing fields: a `toggle` for 'closed', a `toggle` for 'smooth', and a `number` field for 'smooth_steps' with a default value of 1.

### Defining SHAPE_FILL_FIELDS
The `SHAPE_FILL_FIELDS` section is constructed by listing fields: a `toggle` for 'fill', a `color` field for 'material.color', and an `amount` field for 'fill_scale' with a default value of 0.1.

### Defining SHAPE_EDGE_FIELDS
The `SHAPE_EDGE_FIELDS` section is constructed by listing a single `amount` field for 'edge_width' with a default value of 0.05.

### Defining SHAPE_LOOK_SECTIONS
The `SHAPE_LOOK_SECTIONS` array is assembled containing two sections: one defining various boolean toggles ('pixel_art', 'lit', etc.), and a second section that incorporates the `SORTING_FIELDS` from `../sprite-inspector/sorting-fields`.

## Changing it
### Adding a new outline property
1. Define the new field using `toggle`, `number`, or `amount` in `../settings/setting-fields`.
2. Add the new field definition to the `fields` array within `SHAPE_OUTLINE_FIELDS`.
3. Update any associated hints or default values in the field definition.

### Adding a new look section
1. Create a new object conforming to the `SettingSection` structure.
2. Add this new object to the `SHAPE_LOOK_SECTIONS` array.
3. If the new section requires custom fields, ensure they are defined or imported.

## Contracts & pitfalls
- The structure of `SettingSection` must be maintained when adding new sections.
- The `SORTING_FIELDS` array must be correctly imported from `../sprite-inspector/sorting-fields` for `SHAPE_LOOK_SECTIONS` to function correctly.
- Field hints (e.g., `'info.closed'`) rely on external localization/hint systems being available.

## Configuration
No configuration.
