# SettingValues (`src/runtime/setting-values.ts`)

This file provides static utility methods for safely reading and validating configuration values (settings) from arbitrary data structures, ensuring they adhere to defined limits or types.

## Look here to
- How to safely extract a numeric setting that must fall between a minimum and maximum.
- Where to find the default value when a setting is missing or invalid.
- How to read a group of three related numeric settings simultaneously.
- What the structure of `SettingLimits` is for numeric constraints.

## Not here
- Logic for loading settings from persistent storage (this file only processes the loaded data).
- Definitions of the configuration structure itself (only the reading logic is here).

## How it works
### Reading a generic data record
1. Call `SettingValues.record(data)` to convert input `data` into a `Record<string, unknown>`, defaulting to an empty object if `data` is null or not an object.

### Reading a numeric setting
1. Call `SettingValues.number(value, fallback, [min, max])`.
2. If `value` is a finite number, it is clamped between `min` and `max`.
3. Otherwise, the provided `fallback` number is returned.

### Reading a boolean setting
1. Call `SettingValues.flag(value, fallback)`.
2. If `value` is a boolean, it is returned; otherwise, `fallback` is returned.

### Reading a triple of numeric settings
1. Call `SettingValues.triple(value, fallback, limits)`.
2. It iterates three times, calling `SettingValues.number` for each element using the provided `limits` and the corresponding element from the `fallback` `Triple`.

## Changing it
### Adjusting numeric clamping behavior
1. Modify the logic inside `SettingValues.number` to change how `Math.min` and `Math.max` are applied, or change the condition for returning `fallback`.
2. No other files need modification as this is a pure utility function.

### Changing the structure of a triple fallback
1. Update the definition of `Triple` if the required number of elements changes.
2. Update the `fallback` argument passed to `SettingValues.triple` in the calling code.

## Contracts & pitfalls
- `SettingValues.number` assumes that if `min` or `max` are provided, they are valid numbers; passing non-numeric limits will result in unexpected clamping behavior.
- `SettingValues.triple` strictly requires the input `value` to be an array or undefined/null for indexing to work correctly.
- The `SettingLimits` type is defined as `readonly [min: number, max: number]`, meaning the order must be respected when calling `SettingValues.number`.

## Configuration
No configuration.
