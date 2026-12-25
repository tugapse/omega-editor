# Engine Behaviour Inspector Fly Fields (`editor/inspectors/engine-behaviour-inspector/fly-fields.ts`)

This file defines the structured configuration sections (`FLY_SECTIONS`) used to expose flight-related movement and camera settings within the engine behaviour inspector.

## Look here to
- Where can I find the default values for `moveSpeed` and `boostMultiplier`?
- How are the mouse buttons mapped for looking and panning?
- What are the available movement keys that can be configured?
- How do I modify the range or default for `moveDampening`?

## Not here
- The definition of the `amount`, `number`, `choice`, and `text` field constructors are located in [../settings/setting-fields.md](/editor/inspectors/engine-behaviour-inspector/fly-fields.md).

## How it works
### Defining Fly Sections
1. The constant `BUTTONS` defines the mapping between numeric indices (0, 1, 2) and mouse button identifiers ('mouse_left', 'mouse_middle', 'mouse_right').
2. The `FLY_SECTIONS` array is constructed, containing multiple `SettingSection` objects.
3. Each section defines a `title` (a catalog key) and an array of `fields`.
4. Fields are instantiated using helpers (`amount`, `number`, `choice`, `text`) which encapsulate the specific setting logic, including default values, ranges, and hints.

## Changing it
### Adjusting Movement Speed Defaults
1. Locate the `title.movement` section within `FLY_SECTIONS`.
2. Modify the first field definition: `amount('move_speed', 'moveSpeed', '', 1, 0)` to change the default value or range.

### Adding a New Movement Setting
1. Add a new entry to the `fields` array within the desired `SettingSection` in `FLY_SECTIONS`.
2. Use the appropriate field constructor (`amount`, `number`, etc.) and ensure the corresponding setting key is valid for the inspector.

## Contracts & pitfalls
- The `BUTTONS` array strictly maps indices 0, 1, and 2 to specific mouse button strings; changing this mapping requires updating all dependent `choice` fields.
- The `text` fields in the 'title.keys' section rely on the existence of corresponding keys in the `moveKeys` configuration structure.
- The `number` fields rely on the provided range (min, max) and step size for UI constraints.

## Configuration
No configuration.
