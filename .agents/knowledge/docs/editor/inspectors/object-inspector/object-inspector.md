# ObjectInspector (`editor/inspectors/object-inspector/object-inspector.ts`)

This component is responsible for dynamically displaying and managing the editable properties of a selected object within the editor environment.

## Look here to
- How to control which properties are visible using `allowProperties` or `denyProperties`.
- Where to implement logic for handling changes to a property value after it has been modified.
- How to determine the correct inspector component to render based on a property's runtime type.
- How to ensure properties starting with an underscore (`_`) are displayed or hidden.
- What the expected structure of the `ITargetObject` and `ITargetProperty` interfaces are.

## Not here
- The definition of the underlying game engine types like `Color`, `Vector3`, or `SceneEntity` (these are in `omega-game-engine`).
- The logic for scene updates after a property change (handled via `EditorService` and `SceneTreeService`).
- The implementation details of individual inspector controls (e.g., `TextInputInspector`, `ColorInspector`).

## How it works
### Property Loading Flow
1. The `targetObject` input setter is triggered when a new object is selected.
2. The setter calls `loadProperties()`.
3. `loadProperties()` iterates over `Object.keys(object)` of the object's property map.
4. Each key is filtered using `isPropertyValid(key)` to apply visibility rules (allow/deny lists, private status).
5. Valid keys are mapped using `createPropertyViewModel()` to generate an `ITargetProperty` view model.
6. The resulting array populates `this._properties`.

### Value Change Flow
1. A user interacts with a control, calling one of the specific change handlers (`onValueChanged`, `onVectorChanged`, `onColorChanged`).
2. The handler calls `_onPropertyChanged(propertyKey, value)`.
3. `_onPropertyChanged` updates the value in `this._selectedObject.property[propertyKey]`.
4. It emits the `change` event.
5. It calls `loadProperties()` to refresh the view based on the new state.

### Enum Change Flow
1. `onEnumChange` is called when an enum dropdown selection changes.
2. It sets the value in `this._selectedObject!.property[key]`.
3. It calls `this.editorService.requestCanvasResize()`.

## Changing it
### Modifying Property Visibility Rules
1. Adjust the default `denyProperties` array in the component definition if new properties should always be hidden.
2. If a new property type needs to be explicitly allowed, update the `validTypes` input array.
3. If a property should be conditionally visible based on user preference, modify the logic within `isPropertyValid(key)`.

### Adding Support for a New Property Type
1. Define the new type within `omega-game-engine` if it's a custom class, or ensure it matches a known primitive.
2. Update the `validTypes` input array to include the string identifier for the new type.
3. Implement a new handler method (e.g., `onNewTypeChanged`) matching the required signature.
4. Update `getObjectType()` to recognize the new class/type and return the corresponding string.

## Contracts & pitfalls
- The `targetObject` setter must be used to initiate property loading; direct manipulation of `_selectedObject` without setting the input will not trigger property loading.
- `_onPropertyChanged` assumes that if `value` is an `Event`, it should be ignored; this check (`value instanceof Event`) must be maintained if event objects are passed.
- `isPropertyValid` relies on `_selectedObject?.property` existing; if this is null/undefined, no properties will be shown.
- The `getObjectType` method relies on checking `className` property on objects; if a custom object lacks this property, it falls back to `typeof value`.

## Configuration
No configuration.
