# Sprite Inspector Fields (`editor/inspectors/sprite-inspector/sprite-fields.ts`)

This file defines the structure and order of settings displayed in the sprite inspector panel, grouping fields into distinct sections.

## Look here to
- How do I add a new field type (e.g., a slider) to the sprite inspector?
- Where are the default values and constraints for the 'pixels_per_unit' setting defined?
- How can I modify the grouping or order of the fields shown in the sprite inspector?
- Which settings control the flipping and lighting behavior of a sprite?

## Not here
- The specific logic for how 'material.color' is applied to the sprite is not defined here; it is referenced by the `color` field constructor.
- The definition of `SORTING_FIELDS` is located in [editor/inspectors/sprite-inspector/sorting-fields.ts](/editor/inspectors/sprite-inspector/sorting-fields.md).

## How it works
### Defining Sprite Sections
1. The `SPRITE_SECTIONS` array is initialized, containing multiple `SettingSection` objects.
2. The first section defines core sprite properties using fields like `color`, `amount`, and `number` for pivot points and toggles for `flip_x`, `flip_y`, `pixel_art`, etc.
3. The second section, titled 'title.sheet', defines sheet dimensions using `number` fields for `columns`, `rows`, and `amount` for `frame`.
4. The third section, titled 'title.sorting', incorporates the fields defined in `SORTING_FIELDS`.

## Changing it
### Adding a new core sprite property
1. Add a new entry to the `fields` array within the first `SettingSection`.
2. Use the appropriate field constructor (`color`, `amount`, `number`, or `toggle`) and provide the necessary catalog key and binding path.
3. Ensure the binding path correctly maps to the underlying sprite data structure.

### Modifying sheet dimensions
1. Edit the `fields` array in the second `SettingSection` to change or remove the `columns`, `rows`, or `frame` fields.
2. Adjust the default values or constraints passed to the `number` or `amount` constructors as needed.

## Contracts & pitfalls
- The binding paths (e.g., `'material.color'`, `'pixelsPerUnit'`) must precisely match the data structure expected by the sprite object being inspected.
- The `amount` field requires a specific unit suffix (e.g., 'px') and must be used when the value represents a physical quantity.
- The `SORTING_FIELDS` array must be correctly imported from [editor/inspectors/sprite-inspector/sorting-fields.ts](/editor/inspectors/sprite-inspector/sorting-fields.md) for the sorting section to appear.

## Configuration
No configuration.
