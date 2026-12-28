# SettingRow (`src/editor/inspectors/settings/setting-row/setting-row.ts`)

This component renders a single setting row within an inspector panel, managing the display and interaction logic for various types of editable settings based on provided input fields and targets.

## Look here to
- determine if this component should be used to display a specific setting in the inspector
- implement the logic for updating a numeric setting value when an input event occurs
- understand how the component determines if it should be visually animated based on the animation preview state
- find out how to handle setting updates for vector components or discrete choices
- see how to trigger a scene edit notification after a whole value is set

## Not here
- The definition of the various setting types (e.g., `SettingNumber`, `SettingColor`): defined in `../setting-fields`.
- The core logic for how values are read or written to the target object: handled by `SettingsTarget`.
- The implementation of the animation preview state: managed by `AnimationPreviewService` ([editor/animation/preview/animation-preview.service.md]).
- The core editor state management: handled by `EditorService` ([editor/core/editor.service.md]).

## How it works
### Rendering a Setting Row
1. The `SettingRow` component receives `field` (the setting definition), `target` (the object being edited), and `tr` (the translation service) via `@Input()`.
2. The component renders its structure using `setting-row.html`, utilizing directives like `ColorFieldDirective` and `RangeFillDirective` based on the `field` type.
3. The `animated()` method checks `AnimationPreviewService.showing()`. If true, it checks if the `target` has a `behaviour` or `entity` to determine the correct animation context for `animation.animates()`.

### Handling Number Input
1. `setNumber` receives an event from an HTML input.
2. It parses the input value to a `Number`.
3. If the value is finite, it calls `this.target.set(field.at, value)` to update the target.

### Handling Amount Input
1. `setAmount` receives an event from an HTML input.
2. It parses the input value using `SettingFields.parse` against the field's minimum.
3. If parsing succeeds, it updates the target using `this.target.set(field.at, value)`.
4. It then updates the input element's value to reflect the rounded current value from `this.target.get(field.at)`.

### Handling Vector Part Update
1. `setPart` receives an event and a part string.
2. It parses the input value using `SettingFields.parse`.
3. If parsing succeeds, it calls `this.target.setPart(field.at, part, value)` to update the specific part of the target.

### Handling Choice Selection
1. `setChoice` receives an event.
2. It calls `SettingFields.choose(this.target, field, value)` using the selected value from the HTML select element.

### Setting Whole Value
1. `setWhole` receives a `ParticleValue` or `number[]`.
2. It calls `this.target.set(this.field.at, value)`.
3. It emits `this.editor.sceneEdited.emit()` to notify the editor of the change.

## Changing it
### Changing how a specific setting type behaves (e.g., `SettingNumber`)
1. Modify the `setNumber` method in `setting-row.ts` to change how the input event is processed or how the value is applied to `this.target`.
2. If the change requires new parsing logic, update `SettingFields` in `../setting-fields`.
3. Update any relevant unit tests for `SettingRow` and `SettingFields`.

### Adding support for a new setting type
1. Define the new setting type in `../setting-fields`.
2. Add a new handler method (e.g., `setNewType`) to `SettingRow` mirroring the structure of `setNumber` or `setChoice`.
3. Ensure the component template (`setting-row.html`) has the necessary conditional rendering logic to invoke the new handler based on the `field` type.

## Contracts & pitfalls
- The `target` input must implement methods like `set`, `setPart`, and `get` that are compatible with the `SettingField` structure.
- The `field` input must contain a valid `at` property used for accessing the target object.
- `setAmount` relies on `SettingFields.round` to correctly format the input field after updating the target.
- `animated()` relies on `this.target` being castable to `{ behaviour?: EntityBehaviour; entity?: SceneEntity }` when animation is active.
- `setPart` assumes that the value retrieved from `this.target.get(field.at)` is a `Record<string, unknown>`.

## Configuration
No configuration.
