# BehaviourInspector (`src/editor/inspectors/behaviour-inspector/behaviour-inspector.ts`)

This component inspects `EntityBehaviour` instances, displaying their fields as laid out by their class's inspector attributes, even when the behaviour itself lacks specific inspector definitions.

## Look here to
- How to modify the properties displayed when inspecting a behaviour instance?
- Where is the logic to lift the material property from a shader into the main behaviour inspector view?
- How to ensure reference fields (like `@entity` or `@prefab`) are shown even when empty?
- What are the base fields that should always be hidden from the inspector?

## Not here
- The definition of the behaviour itself: found in `EntityBehaviour`.
- The rendering of the inspector panel: handled by [BehaviourPanel](/editor/inspectors/behaviour-panel/behaviour-panel.md).
- Specific control logic for text inputs: found in [TextInputInspector](/editor/inspectors/controls/text-input-inspector/text-input-inspector.md).
- Internationalization strings: managed by [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Loading Properties for Behaviour Inspection
1. `loadProperties()` is called when the `behaviour` input changes.
2. It calls `super.loadProperties()` to get initial properties.
3. It filters out properties that are considered base fields using `BehaviourInspector.baseField(behaviour, p.key)`.
4. If a `behaviour` exists, it calls `withReferences(behaviour, this._properties)` to inject reference slots.
5. It calls `liftMaterial()` to potentially move the material property.
6. It sets `this.layout` using `InspectorLayouts.of(behaviour, this._properties)`.
7. It initializes or updates `this.target` if the behaviour changes.

### Handling Reference Field Picking
1. `onReferencePicked` is triggered when a reference value is selected.
2. It checks if the row is read-only; if so, it exits.
3. It calls `EntityRefs.forget(behaviour, row.item.key)` to clear any waiting references.
4. It sets the behaviour property using the picked value, handling prefab vs. non-prefab types.

## Changing it
### Modifying Base Field Exclusion
1. Update `BehaviourInspector.baseField` in this file to change which properties are automatically excluded from inspection.
2. If changing the logic affects how `RendererBehaviour` is treated, ensure the check `!(behaviour instanceof RendererBehaviour)` is updated.

### Adjusting Material Lifting Logic
1. Modify `liftMaterial()` to change the condition for lifting the material (e.g., checking for a different property type on the shader).
2. Update the logic to find the correct index (`at`) in `this._properties` to insert the new "material" item.

## Contracts & pitfalls
- The component relies on `EntityBehaviour` having properties that can be inspected via `getInspectorSpec(behaviour)`.
- `onReferencePicked` assumes that if the property type is "prefab", the value should be treated as a string or empty string.
- `loadProperties` relies on `super.loadProperties()` to populate the initial set of properties before filtering and reference injection.
- The `target` is initialized only if the behaviour changes and is not already set.

## Configuration
No configuration.
