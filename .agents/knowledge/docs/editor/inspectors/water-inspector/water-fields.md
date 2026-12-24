# Water Inspector Fields (`src/editor/inspectors/water-inspector/water-fields.ts`)

This file defines the structured settings sections (`SettingSection`) used to configure the visual properties of water surfaces and water volumes within the editor.

## Look here to
- Define the parameters for the general water surface inspector (`WATER_SECTIONS`).
- Configure the specific settings for water volumes (`WATER_VOLUME_SECTIONS`).
- Adjust the parameters for underwater visual effects (`UNDERWATER_SECTION`).
- Change the available choices for reflection sources in the water inspector.

## Not here
- The implementation logic for how these settings are applied to the rendering pipeline.
- The definition of the base setting field types (`choice`, `color`, `number`, `toggle`) which are imported from `../settings/setting-fields`.

## How it works
### Defining Underwater Settings
The `UNDERWATER_SECTION` is defined as a static configuration object containing fields for underwater visual properties like `underwater`, `underwater_sight`, `underwater_sway`, `caustics`, and `sun_rays`.

### Defining Water Surface Sections
The `WATER_SECTIONS` array is constructed by listing several configuration objects:
1. The 'waves' section defines parameters like `wave_height`, `wave_length`, `wave_direction`, `wave_speed`, `choppiness`, and `ripples`.
2. The 'color' section defines `shallow_color`, `deep_color`, `color_depth`, `clarity`, and `refraction`.
3. The 'foam' section defines `foam`, `foam_color`, `foam_depth`, `foam_size`, `foam_speed`, and `crest_foam`.
4. The 'light' section defines `reflection_source` (using a choice between 'scene', 'sky', or 'color'), `reflection_color`, `reflection`, and `glint`.
5. The `UNDERWATER_SECTION` is appended.
6. A final section is appended containing toggles for `receive_shadows` and `play_in_editor`.

### Defining Water Volume Sections
The `WATER_VOLUME_SECTIONS` array is constructed similarly to `WATER_SECTIONS`, but it contains:
1. A 'waves' section with volume-specific wave parameters.
2. A 'color' section with volume-specific color parameters.
3. The `UNDERWATER_SECTION` is appended.
4. A final section is appended containing a text field for `level_global`.

## Changing it
### Modifying Wave Parameters
To change how wave height is controlled, modify the `wave_height` field within the 'waves' section of either `WATER_SECTIONS` or `WATER_VOLUME_SECTIONS`, adjusting its range or default value.

### Adding a New Water Surface Setting
To introduce a new setting to the main water surface inspector, add a new field definition to the `fields` array of an existing section in `WATER_SECTIONS`, or create a new section object and append it to `WATER_SECTIONS`.

### Altering Water Volume Configuration
To change how water volumes are inspected, modify the fields within `WATER_VOLUME_SECTIONS`, or append a new configuration object to this array.

## Contracts & pitfalls
- The structure of `SettingSection` (requiring a `title` and `fields`) must be maintained for all entries in `WATER_SECTIONS` and `WATER_VOLUME_SECTIONS`.
- The `UNDERWATER_SECTION` is reused; changes here affect both surface and volume inspectors unless overridden.
- The `choice` field in the 'light' section relies on specific string keys ('scene', 'sky', 'color') being valid identifiers elsewhere in the system.

## Configuration
No configuration.
