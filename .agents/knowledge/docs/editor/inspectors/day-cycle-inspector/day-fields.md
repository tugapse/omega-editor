# DayCycleInspector (`editor/inspectors/day-cycle-inspector/day-fields.ts`)

This file defines the structured settings sections for controlling day cycle parameters, including time, speed, lighting, and color profiles.

## Look here to
- modify the default range or step for the `dayCycleSettings.speed` setting
- change the conditions under which `title.light_colors` or `title.night_light` sections appear
- adjust the default values for `dayCycleSettings.timeOfDay` or `sun.sunHeight`
- add a new configurable parameter to the day cycle settings structure

## Not here
- The definition of `DayTarget` structure: found in [./day-target.md](/editor/inspectors/day-cycle-inspector/day-target.md).
- The implementation details of the `color` or `number` field types: found in [../settings/setting-fields.md](/editor/inspectors/settings/setting-fields.md).

## How it works
### Defining Day Cycle Sections
1. The file initializes constants like `AIR`, `COLORS`, and `NO_AIR` which define mode presets for toggles.
2. It defines the `hour` helper function to generate settings for sunrise, noon, sunset, and night time points.
3. It constructs the `DAY_SECTIONS` array, which is an ordered list of `DaySection` objects.
4. Each `DaySection` contains a `title` and an array of `fields` (defined using `number`, `color`, or `toggle` helpers).
5. Some sections conditionally render based on a `when` predicate against a `DayTarget` instance (e.g., `title.light_colors` requires `day.ownLight`).

## Changing it
### Adjusting Day Speed Range
1. Locate the `title.day` section within `DAY_SECTIONS`.
2. Modify the `number` field definition for `'day_speed'` to change the min/max/step values.
3. Ensure the corresponding hint string in `{ hint: 'info.day_speed' }` is updated if the meaning changes.

### Adding a New Conditional Section
1. Define a new `DaySection` object, ensuring it extends `SettingSection` and includes a `title`.
2. If the section's visibility depends on the day state, implement the `when: (day) => boolean` predicate using logic against `DayTarget` properties.
3. Insert the new section into the `DAY_SECTIONS` array at the desired position.

## Contracts & pitfalls
- The order of sections in `DAY_SECTIONS` dictates the order in which settings are presented to the user interface.
- The `when` predicate functions must correctly access and interpret the `DayTarget` object passed to them.
- Field definitions rely on specific keys (e.g., `'dayCycleSettings.timeOfDay'`) which must match the expected configuration structure elsewhere.
- The `hour` helper relies on the existence of 'sunrise', 'noon', 'sunset', and 'night' keys being used consistently across color and time settings.

## Configuration
No configuration.
