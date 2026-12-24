# SettingRow (`src/editor/inspectors/settings/setting-row/setting-row.ts`)

This component renders a single setting row within an inspector panel, handling the display and modification of a specific property value on a target entity or behaviour.

## Look here to
- How to make the setting row visually react when the animation preview is active?
- Where is the logic to update a numeric setting value on the target?
- How do I change the way a vector setting is updated for a specific part?
- Which component handles the translation of setting option labels?

## Not here
- The definition of the setting fields themselves: see `../setting-fields`.
- The core logic for animation preview state: see [AnimationPreviewService](/editor/animation/preview/animation-preview.service.md).
- The definition of the target object being modified: see [SettingsTarget](/editor/inspectors/settings/settings-target.md).

## How it works
### Rendering the setting row
1. The component receives `field` (the setting definition), `target` (the object to modify), and `tr` (the translation service) via `@Input`.
2. The `animated()` getter checks `AnimationPreviewService.showing()` and determines if the target's behaviour or entity is being animated to decide if the row should have the `animated` class.
3. User interaction triggers specific setter methods (`setNumber`, `setAmount`, `setPart`, `setChoice`, `setColor`) based on the `field` type, which then call methods on `this.target` to persist the change.

### Setting a numeric value
1. `setNumber` reads the input value, converts it to a finite number, and calls `this.target.set(field.at, value)`.

### Setting an amount value
1. `setAmount` parses the input value using `SettingFields.parse` (respecting `field.min`), and if valid, calls `this.target.set(field.at, value)`.
2. It then updates the input element's value to reflect the rounded current value from `this.target.get(field.at)`.

### Setting a vector part value
1. `setPart` parses the input value and calls `this.target.setPart(field.at, part, value)`.

### Setting a choice value
1. `setChoice` uses `SettingFields.choose` to apply the selected value from the HTML `<select>` element to the target.

### Setting a color value
1. `setColor` uses `SettingFields.setHex` to apply the hex value from the input element to the target.

## Changing it
### Modifying how `setAmount` updates the input display
1. Locate `setAmount` in `setting-row.ts`.
2. Adjust the logic within `setAmount` to change how `String(SettingFields.round(this.target.get(field.at)))` is calculated or formatted.

### Changing the animation check logic
1. Modify the `animated()` getter in `setting-row.ts`.
2. Update the condition checking `this.animation.animates(...)` if the criteria for triggering the animated class need to change.

## Contracts & pitfalls
- The `target` input must resolve to an object that supports `set(key, value)` and `setPart(key, part, value)` methods, or the setters will fail or behave unexpectedly.
- `setAmount` relies on `SettingFields.parse` correctly handling the `field.min` constraint.
- `protected part` assumes that `this.target.get(field.at)` returns an object structure where the specified `part` key exists and holds a numeric value.
- The `animated()` getter relies on `this.target` being castable to `{ behaviour?: EntityBehaviour; entity?: SceneEntity }`.

## Configuration
No configuration.
