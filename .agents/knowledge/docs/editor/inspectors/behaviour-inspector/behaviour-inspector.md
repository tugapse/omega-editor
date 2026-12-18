# BehaviourInspector (`src/editor/inspectors/behaviour-inspector/behaviour-inspector.ts`)

This component is responsible for displaying and allowing modification of properties associated with an `EntityBehaviour` instance by dynamically rendering specialized inspectors for different property types.

## Look here to
- How to modify the properties displayed when an `EntityBehaviour` is selected for inspection.
- Where to find the list of properties that are explicitly excluded from rendering in the inspector.
- How to trigger the removal of a behaviour instance from its parent entity.
- How to customize the mapping of rendering enums like `RenderLayer` or `CullFace`.

## Not here
- The definition or structure of `EntityBehaviour` itself (it is passed in via the `behaviour` input).
- The implementation details of the specific control components like `BooleanInspector` ([editor/inspectors/controls/boolean-inspector/boolean-inspector.md]).
- The logic for entity removal, which relies on the parent entity having a `removeBehaviour` method.

## How it works
### Initializing Inspection
1. The component receives an `EntityBehaviour` via the `@Input() set behaviour(value: EntityBehaviour)` setter.
2. Upon receiving the behaviour, it sets the internal `_selectedObject` and calls `loadProperties()`.
3. `loadProperties()` calls `super.loadProperties()`, then iterates over `drawingEnums` (derived from `RenderLayer`, `CullFace`, etc.) to populate `_renderProperties` by creating `ITargetProperty` objects for enum types.
4. It then iterates over `renderBooleans` to populate `_renderEnable` with properties marked as boolean.

### Handling Property Changes
1. When an enum value changes, `onEnumChanged` updates the property directly on the selected behaviour object (`this._selectedObject!.property[item.key] = $event.value`).
2. When a default property changes, `onDefaultChanged` updates the property on the behaviour object via the getter/setter (`this.behaviour[item.key] = value`).

### Removing Behaviour
1. `onRemoveBehaviourRequested` calls `confirmationService.confirm` to prompt the user.
2. If confirmed, it executes `this.behaviour.parent.removeBehaviour(this.behaviour)`.

## Changing it
### Adding a new property type to be inspected
1. Add the new property name to the `renderBooleans` array if it is a boolean toggle.
2. If the property is an enum, add it to the `drawingEnums` object, mapping the enum keys to the required `{ key: string; value: number }[]` structure.
3. Ensure the new property is not listed in `denyProperties`.

### Excluding a property from rendering
1. Add the property name to the `denyProperties` array.

## Contracts & pitfalls
- The `behaviour` input setter relies on the incoming `EntityBehaviour` having a `parent` property that exposes a `removeBehaviour(behaviour: EntityBehaviour)` method.
- The `loadProperties` method relies on the structure of `RenderLayer`, `CullFace`, `DephFunction`, and `FaceWinding` being accessible via `Object.keys()` and having non-numeric keys to be processed.
- `onDefaultChanged` explicitly checks for `instanceof Event` to prevent accidental assignment of DOM events to properties.

## Configuration
No configuration.
