# ObjectInspector (`src/editor/inspectors/object-inspector/object-inspector.ts`)

This component is responsible for displaying and allowing modification of properties for a selected object within the editor environment.

## Look here to
- How to filter which properties are visible on the ObjectInspector component.
- Where to implement logic for handling changes to a property value.
- How to determine the correct UI component (e.g., ColorInspector, VectorInspector) for a given property type.
- How to trigger a scene update after a property change.

## Not here
- The definition of the core object structure: `ITargetObject` and `ITargetProperty` are defined here.
- The implementation details of specific inspector components: e.g., `ColorInspector` is imported from `../color-inspector/color-inspector`.
- The definition of engine types like `SceneEntity` or `Transform` are imported from `omega-game-engine`.

## How it works
### Loading properties for a selected object
1. The `targetObject` input setter is triggered when a new object is selected.
2. `loadProperties()` is called, which checks if `this._selectedObject?.property` exists.
3. It iterates over keys in `this._selectedObject.property`, filtering them using `isPropertyValid(key)`.
4. For each valid key, `createPropertyViewModel(key, object[key])` generates a view model.
5. The resulting list populates `this._properties`.

### Handling property value changes
1. A change event is received via `onValueChanged`, `onVectorChanged`, or `onColorChanged`.
2. The corresponding handler calls `_onPropertyChanged(property.key, value)`.
3. `_onPropertyChanged` updates the value in `this._selectedObject.property[propertyKey]`.
4. It emits the `change` event containing the updated property object.
5. It calls `loadProperties()` to refresh the inspector view based on the change.

### Updating the scene after modification
1. The `updateScene()` method is called after a property change.
2. It retrieves the current scene via `this.editorService.scene`.
3. It emits the `onSceneUpdated` event from `this.editorService` using the scene object.

## Changing it
### Modifying property visibility rules
1. Adjust the `allowProperties` or `denyProperties` input arrays on `ObjectInspector`.
2. Modify the logic within `isPropertyValid(key)` to change filtering behavior.
3. If adding a new property type, update the `validTypes` input array.

### Changing how object types are identified
1. Modify the `getObjectType(value)` method.
2. Add new `case` statements to the `switch` block or new `instanceof` checks to correctly classify engine types (e.g., `newEngineType()`).

### Implementing a new property type handler
1. Create a new inspector component (e.g., `NewInspector`).
2. Register it in the `imports` array of `@Component`.
3. Update `validTypes` to include the string identifier for the new type.
4. Implement the necessary event handler (e.g., `onNewTypeChanged`) in `ObjectInspector` to process the input from the new component.

## Contracts & pitfalls
- The `targetObject` input must contain a `property` object for property loading to occur; otherwise, `_properties` remains empty.
- Property modification via `_onPropertyChanged` updates the object in place and immediately calls `loadProperties()`, which may trigger re-rendering.
- The `isPropertyValid` method enforces that properties starting with `_` are generally hidden unless `showPrivateProperties` is true.
- The `_serializationIgnoreKeys` array on the object's property must be correctly maintained by the caller if properties should not be saved.

## Configuration
No configuration.
