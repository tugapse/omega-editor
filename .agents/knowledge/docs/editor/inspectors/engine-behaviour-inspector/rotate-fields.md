# RotateFields (`editor/inspectors/engine-behaviour-inspector/rotate-fields.ts`)

This file defines the structure for rotation fields used within engine behaviour inspectors, specifically configuring the rotation axis and speed controls.

## Look here to
- Define or modify the rotation axis options available in the inspector.
- Change the default rotation speed value or its step size.
- Add a new set of rotation fields to the inspector configuration.

## Not here
- The definition or usage of `SettingSection` or `vector` types, which are imported from `../settings/setting-fields`.
- The logic that consumes or renders these fields, which resides in the inspector components.

## How it works
### Defining Rotation Fields
1. The constant `ROTATE_SECTIONS` is initialized as an array of `SettingSection`.
2. This array contains one section, which defines two fields:
    a. A `vector` field named 'axis' allowing selection from ['x', 'y', 'z'] with a default of 0.1, using the hint 'info.axis'.
    b. An `amount` field named 'speed' with a default of 0.005, using the hint 'info.rotate_speed'.

## Changing it
### Adjusting Rotation Speed Granularity
1. Modify the default value or step size within the `amount('speed', ...)` call in `ROTATE_SECTIONS`.
2. If changing the step size, ensure consistency with how the inspector consumes this value.

### Adding a New Rotation Configuration Block
1. Define a new object conforming to `SettingSection` and add it to the `ROTATE_SECTIONS` array.
2. Ensure the new fields use appropriate hints if they rely on external documentation.

## Contracts & pitfalls
- The structure relies on the `vector` and `amount` constructors from `../settings/setting-fields` behaving as expected for field definition.
- The field hints (`info.axis`, `info.rotate_speed`) must correspond to known documentation keys used by the UI layer.

## Configuration
No configuration.
