# Sky Inspector Fields (`src/editor/inspectors/sky-inspector/sky-fields.ts`)

This file defines the structured settings fields (`SKY_FIELDS`) and grouped sections (`SKY_SECTIONS`) used for configuring the sky rendering system within the editor inspector.

## Look here to
- find the specific setting field for `material.turbidity`
- determine which settings sections are visible based on boolean flags like `sun.useSun`
- understand the dependency logic for `clouds.edgeSoftness` based on atmosphere settings
- see the full list of configurable parameters for the sky, sun, moon, and clouds
- check the default values and ranges for `material.airColor`

## Not here
- The definition of `SettingField` or `SettingsTarget` (see `../settings/setting-fields` and `../settings/settings-target`).
- The specific logic for how `SkyMode` values (`AIR`, `COLORS`, etc.) are constructed (see `./sky-target`).

## How it works
### Defining Global Sky Parameters
1. The `SKY_FIELDS` array is constructed by listing individual settings using functions like `number` and `color`.
2. Each field is assigned a target path (e.g., `'material.turbidity'`) and specific constraints (min/max/step).
3. Modes (like `AIR`, `COLORS`, `PICTURE`) are applied to fields to conditionally apply hints or default values based on the active sky mode.

### Defining Configurable Sections
1. The `SKY_SECTIONS` array is iterated over, where each element defines a logical grouping.
2. Each section has a `shows` string which acts as a visibility gate, controlled by a setting elsewhere (e.g., `'sun.useSun'`).
3. The `fields` array within a section contains the specific `SettingField` instances relevant to that group.
4. The `FLAT_CLOUDS` function is used as a conditional check (`when: FLAT_CLOUDS`) on `clouds.edgeSoftness`, which evaluates the current state of `material.atmosphere` and `clouds.volumetric` on the target settings.

## Changing it
### Adding a new global sky parameter
1. Add a new entry to the `SKY_FIELDS` array, specifying the field type (`number`, `color`, etc.), target path, and constraints.
2. Determine which `SkyMode` applies to the new field and include it in the field definition's options.

### Adding a new configuration section (e.g., 'Nebulae')
1. Define a new object conforming to the `SkySection` interface.
2. Set the `title` and the visibility gate using the `shows` string (e.g., `'nebulae.useNebulae'`).
3. Populate the `fields` array with the relevant `SettingField` instances for the new section.
4. Append the new section object to the `SKY_SECTIONS` array.

## Contracts & pitfalls
- The `shows` string in `SkySection` must correspond to a boolean setting key that controls visibility elsewhere in the system.
- `FLAT_CLOUDS` relies on the existence and state of `material.atmosphere` and `clouds.volumetric` being correctly populated in the `SettingsTarget`.
- Field definitions rely on the imported `SettingField` constructors (`number`, `color`, `toggle`) to correctly map to the underlying settings structure.

## Configuration
No configuration.
