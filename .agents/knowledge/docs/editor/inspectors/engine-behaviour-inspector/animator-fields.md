# Animator Fields (`editor/inspectors/engine-behaviour-inspector/animator-fields.ts`)

This file defines the configuration sections and options available for inspecting and modifying an `Animator` object within the engine behaviour inspector.

## Look here to
- How to list available animation clips for the `default_clip` choice field.
- Where to define the settings for `play_on_start`, `loop`, and `in_place` toggles on an Animator.
- How to expose the animation `speed` setting with its specific display format ('×').
- What the structure of the `animatorSections` array is for inspector rendering.

## Not here
- The definition or implementation of the `Animator` class itself (it is imported from `omega-game-engine`).
- The specific logic for how `choice`, `toggle`, or `amount` fields are rendered or processed (these are imported from `../settings/setting-fields`).

## How it works
### Generating Clip Options
1. `clipOptions(animator)` is called to generate the list of available clips.
2. It extracts all unique clip names from `animator.clipList`, filtering out any null/empty names.
3. It checks if `animator.defaultClip` exists and adds it to the set of names.
4. It returns an array of `SettingOption` objects, starting with a placeholder empty option, followed by options for every unique clip name found.

### Defining Animator Settings
1. `animatorSections(animator)` returns an array containing one `SettingSection`.
2. This section contains fields defined using `choice`, `toggle`, and `amount` constructors, mapping configuration keys (e.g., 'default_clip') to internal property names (e.g., 'defaultClip').
3. The `choice` field uses `clipOptions(animator)` as its option provider.

## Changing it
### Modifying the available animation clips
1. Update the logic within `clipOptions(animator)` if the source of clip names changes.
2. Ensure that `animator.clipList` correctly populates with all intended clips before this function is called.

### Adding a new animator setting
1. Add a new field definition (e.g., `toggle('new_setting', 'newSetting')`) into the `fields` array within `animatorSections`.
2. If the setting requires custom options, use the appropriate field constructor (e.g., `amount`, `choice`) and ensure the necessary provider function is available.

## Contracts & pitfalls
- The `clipOptions` function relies on `animator.clipList` containing objects that have a `name` property, and `animator.defaultClip` being a valid string name if set.
- The `choice` field relies on the provider function (`clipOptions`) returning an array of valid `SettingOption` objects.
- The `amount` field uses a hardcoded minimum value of `0.1` for speed; changing this requires updating the `amount` call.

## Configuration
No configuration.
