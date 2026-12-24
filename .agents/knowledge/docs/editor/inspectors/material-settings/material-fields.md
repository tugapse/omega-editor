# Material Fields Definitions (`editor/inspectors/material-settings/material-fields.ts`)

This file defines the structured data for material settings inspectors, including available texture slots and specific configuration sections for color, surface, and cutout properties.

## Look here to
- Find the list of standard texture slots available for engine materials.
- Define a new configuration section for a material inspector.
- Modify the default range or hints for surface properties like roughness or metallic.
- Change the available texture keys exposed in the material editor.

## Not here
- The definition or usage of the `color`, `number`, `SettingSection`, or `vector` field types themselves (see `../settings/setting-fields`).
- The logic that consumes these definitions to render the inspector UI (likely in the main editor loop).

## How it works
Definitions only: no runtime flow. This file exports constant arrays (`MATERIAL_TEXTURES`, `CUTOUT_SECTIONS`, `COLOR_SECTIONS`, `SURFACE_SECTIONS`) that structure the available material properties for use by the editor UI.

## Changing it
### Adding a new texture slot
1. Define a new `key` and `label` for the texture in the `MATERIAL_TEXTURES` array.
2. Ensure the corresponding texture type is supported by the engine backend.

### Adding a new surface property section
1. Define a new `SettingSection` object within `SURFACE_SECTIONS`.
2. Add the desired fields using `number()` or `vector()` constructors, specifying the correct key, default value, and range.

## Contracts & pitfalls
- The keys used in `MATERIAL_TEXTURES` must correspond to actual texture slots recognized by the material system.
- The ranges provided to `number()` fields (e.g., `0, 1, 0.01`) define the valid input space for the inspector and must match backend expectations.
- The structure of `SettingSection` relies on the field constructors from `../settings/setting-fields`.

## Configuration
No configuration.
