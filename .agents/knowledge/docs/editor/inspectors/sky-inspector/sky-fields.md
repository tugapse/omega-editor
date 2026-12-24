# Sky Inspector Fields (`editor/inspectors/sky-inspector/sky-fields.ts`)

This file defines the structured data models (`SkySection` and `SKY_FIELDS`, `SKY_SECTIONS`) used to configure the various visual parameters of the sky environment within the inspector UI.

## Look here to
- find the configuration fields for atmospheric properties like turbidity and air color
- determine which sections of the sky inspector are visible based on boolean settings (e.g., 'sun.useSun')
- see the specific parameters available for configuring clouds, such as 'clouds.thickness' or 'clouds.wind'
- understand the dependency structure between different sky modes (e.g., AIR vs. COLORS)

## Not here
- The definition of the `SettingField` or `SkyMode` types themselves (see `../settings/setting-fields` and `./sky-target`).
- The logic that reads or applies these settings to the rendering engine.

## How it works
### Defining Global Sky Parameters
1. The file defines `SKY_FIELDS`, a list of `SettingField` instances, which represent core, universal sky settings (like `turbidity`, `air_density`, `brightness`).
2. These fields are grouped into different modes (`AIR`, `COLORS`, `PICTURE`, `NO_AIR`) using the `modes` helper function.
3. The file defines `SKY_SECTIONS`, a list of `SkySection` objects. Each section groups related fields (e.g., Sun, Moon, Clouds) and dictates its visibility via the `shows` string (e.g., `'sun.useSun'`).

### Defining Section-Specific Fields
1. For each entry in `SKY_SECTIONS`, the associated `fields` array populates the inspector UI with specific controls relevant to that feature (e.g., the 'clouds' section contains fields for `clouds.height` and `clouds.layers`).
2. The visibility of the entire section is controlled by the `shows` property, which must correspond to a setting key elsewhere in the configuration.

## Changing it
### Adding a new sky feature section (e.g., 'nebula')
1. Define the new feature's visibility setting key (e.g., `'nebula.useNebula'`).
2. Create a new object conforming to `SkySection` and add it to `SKY_SECTIONS`, setting its `title` and `shows` property.
3. Define the required fields for the nebula within that section, using `number` or `color` constructors, referencing appropriate setting keys (e.g., `'nebula.density'`).

### Modifying existing sky parameter constraints
1. Locate the relevant field within `SKY_FIELDS` or within a section's `fields` array in `SKY_SECTIONS`.
2. Adjust the constraints (min/max values, step size) provided to the constructor (e.g., changing `0, 20, 0.1` for `turbidity`).
3. Ensure the associated setting key (e.g., `'material.turbidity'`) is correctly referenced.

## Contracts & pitfalls
- The `shows` string in `SkySection` must exactly match a setting key that controls visibility elsewhere in the system (e.g., `'sun.useSun'`).
- Field definitions rely on the `modes` helper correctly combining mode flags (e.g., `{ ...AIR, hint: 'info.turbidity' }`).
- The order of fields within `SKY_FIELDS` and `SKY_SECTIONS` dictates the order they appear in the UI.
- Values provided to `number` and `color` constructors must align with the expected data types used by the rendering backend.

## Configuration
No configuration.
