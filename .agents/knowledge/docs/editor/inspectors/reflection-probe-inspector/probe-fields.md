# Reflection Probe Inspector Fields (`editor/inspectors/reflection-probe-inspector/probe-fields.ts`)

This file defines the structure and available fields for the reflection probe inspector panel, controlling how probe updates and rendering parameters are configured.

## Look here to
- How do I change the available update modes for a reflection probe?
- Where can I adjust the resolution or size of a reflection probe?
- How is the 'everyFrames' setting conditionally displayed based on 'updateMode'?
- What are the default ranges for 'intensity', 'ambient', and 'blend'?

## Not here
- The definition of `ProbeUpdate` enum values: found in `omega-game-engine`.
- The implementation logic for applying these settings to a probe: likely in the probe component itself.

## How it works
### Defining Probe Sections
1. The constant `SIZES` is initialized, mapping numerical values to display strings (e.g., 64 to "64²").
2. The array `PROBE_SECTIONS` is constructed, containing one `SettingSection`.
3. This section defines a list of fields using helper functions (`choice`, `number`) which map to specific probe properties (`updateMode`, `everyFrames`, `resolution`, etc.).
4. Field visibility for `everyFrames` is conditionally set to only appear when `probe.get('updateMode')` equals `ProbeUpdate.Frames`.

## Changing it
### Modifying available Probe Update Modes
1. Update the `ProbeUpdate` enum values within `omega-game-engine` if new modes are required.
2. Update the `choice` field definition in `PROBE_SECTIONS` to include the new mode and its corresponding catalog key.

### Adjusting Field Ranges and Defaults
1. Modify the constraints (min/max/step) within the `number()` field definitions in `PROBE_SECTIONS` to change input validation or default values.
2. Update the `SIZES` array if new resolution options need to be exposed in the inspector.

## Contracts & pitfalls
- The `when` condition for `everyFrames` strictly relies on the value returned by `probe.get('updateMode')` matching `ProbeUpdate.Frames`.
- Field hints (`hint: 'info....'`) rely on external localization or documentation systems being correctly configured.
- The `SIZES` array uses hardcoded values; adding new sizes requires modifying this array directly.

## Configuration
No configuration.
