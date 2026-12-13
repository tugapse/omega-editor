# BehaviourInspector (`src/editor/inspectors/behaviour-inspector/behaviour-inspector.ts`)

This component is responsible for displaying and allowing modification of specific properties related to an `EntityBehaviour` instance within the editor interface.

## Look here to
- How to display properties derived from `RenderLayer`, `CullFace`, `DephFunction`, `FaceWinding`, or `NumberRange`?
- Where to find the list of boolean properties that can be toggled on an `EntityBehaviour`?
- How to trigger the removal of the `EntityBehaviour` instance from its parent?
- How to update the `EntityBehaviour` properties when a user interacts with the inspector fields?

## Not here
- The definition of `EntityBehaviour` or its properties: defined in `omega-game-engine`.
- The generic logic for property inspection: handled by `ObjectInspector` ([../object-inspector/object-inspector.md]).
- The UI components used for input: `BooleanInspector` ([../components/inspector-components/boolean-inspector/boolean-inspector.md]) and `TextInputInspector` ([../components/inspector-components/text-input-inspector/text-input-inspector.md]).

## How it works
### Loading Behaviour Properties
1. The component receives an `EntityBehaviour` via the `behaviour` `@Input()`.
2. The `behaviour` setter calls `loadProperties()`.
3. `loadProperties()` first calls `super.loadProperties()`.
4. It iterates over keys in `this.drawingEnums` (derived from `RenderLayer`, `CullFace`, etc.).
5. For each enum key, it checks if the property exists on `this._selectedObject?.property`.
6. If present, it constructs an `ITargetProperty` of type 'enum' and pushes it to `this._renderProperties`.
7. It then iterates over `this.renderBooleans`.
8. For each boolean name, it checks if the property exists on `this._selectedObject?.property`.
9. If present, it constructs an `ITargetProperty` of type 'boolean' and pushes it to `this._renderEnable`.

### Handling Property Updates
1. When an enum selection changes, `onEnumChanged` updates the property directly on `this._selectedObject!.property`.
2. When a default value changes, `onDefaultChanged` updates the property on `this.behaviour[item.key]`.
3. When removal is requested, `onRemoveBehaviourRequested` uses `confirmationService` to prompt the user; if confirmed, it calls `this.behaviour.parent.removeBehaviour(this.behaviour)`.

## Changing it
### Adding a new enum property type
1. Add the new enum type to `omega-game-engine` if it's not already defined.
2. Update `this.drawingEnums` in `BehaviourInspector` to map the new enum keys (e.g., `newEnumName`) to its corresponding values from the engine types.
3. Ensure the new enum type is correctly castable in the mapping logic.

### Adding a new boolean property to inspect
1. Add the property name to the `this.renderBooleans` array.
2. Ensure the property exists on the `EntityBehaviour` object in `omega-game-engine`.

### Changing the removal confirmation message
1. Update the translation key used in `onRemoveBehaviourRequested` within `tr('question.confirm_remove_behaviour', ...)`.

## Contracts & pitfalls
- The component relies on `this._selectedObject` being populated correctly upon receiving the `behaviour` input.
- `onDefaultChanged` explicitly checks for `instanceof Event` and returns early; inputs that are events will not modify the behaviour.
- `denyProperties` explicitly excludes several properties (`active`, `parent`, `mesh`, etc.) from inspection, which must remain consistent with the engine's structure.
- The logic for populating `this.drawingEnums` relies on filtering keys where `Number.isNaN(+k)` is true for the respective engine enums.

## Configuration
No configuration.
