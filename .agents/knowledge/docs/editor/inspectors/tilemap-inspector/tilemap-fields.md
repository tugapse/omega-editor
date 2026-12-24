# Tilemap Inspector Fields (`src/editor/inspectors/tilemap-inspector/tilemap-fields.ts`)

This file defines the structure and fields displayed in the Tilemap Inspector panel, organizing settings into distinct sections like title, grid, and sorting.

## Look here to
- Define a new configuration section for the tilemap inspector.
- Add a new editable field (e.g., a new toggle or number input) to the tilemap settings.
- Change the default values or constraints for existing tilemap properties like `columns` or `tileSize`.
- Modify the order in which the Tilemap Inspector sections appear.

## Not here
- The actual logic for how the tilemap data is read or written.
- The definition of the `SettingSection` or the specific field types (`number`, `toggle`, `amount`).
- The contents of the `SORTING_FIELDS` array, which is imported from [src/sprite-inspector/sorting-fields.md](/src/sprite-inspector/sorting-fields.md).

## How it works
### Defining Tilemap Sections
1. The `TILEMAP_SECTIONS` array is initialized, containing an array of `SettingSection` objects.
2. Each `SettingSection` is defined with a `title` (a catalog key) and an array of `fields`.
3. Fields are instantiated using helper functions (`number`, `amount`, `toggle`) which encapsulate the field's type, key, default value, and constraints.
4. The `title.sorting` section utilizes the pre-defined `SORTING_FIELDS` array imported from `../sprite-inspector/sorting-fields`.

## Changing it
### Adding a new Grid Setting
1. Define the new field using the appropriate helper function (e.g., `number('new_setting', 'newSetting', '', 0, 100, 1)`).
2. Insert the new field definition into the `fields` array of the `title.grid` section within `TILEMAP_SECTIONS`.
3. If the new setting requires a UI hint, ensure the corresponding catalog key is available.

### Adding a new Top-Level Section
1. Create a new object conforming to the `SettingSection` structure.
2. Define its `title` and populate its `fields` array with the necessary field definitions.
3. Append the new section object to the `TILEMAP_SECTIONS` array.

## Contracts & pitfalls
- The `title` keys used in `SettingSection` must correspond to valid catalog keys recognized by the UI system.
- Field constraints (min/max values) defined in `number` and `amount` helpers must be respected by the underlying editor logic.
- The `SORTING_FIELDS` array must contain fields compatible with the tilemap context, as it is imported from [src/sprite-inspector/sorting-fields.md](/src/sprite-inspector/sorting-fields.md).

## Configuration
No configuration.
