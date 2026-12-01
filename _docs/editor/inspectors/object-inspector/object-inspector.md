## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **ObjectInspector** | [src/editor/inspectors/object-inspector/object-inspector.ts](/src/editor/inspectors/object-inspector/object-inspector.ts) |

This component is responsible for providing a detailed, interactive panel that allows users to inspect and modify the properties of a selected object within the editor scene. It dynamically reads the properties of the target object, filters them based on user configuration (allow/deny lists), and renders the appropriate UI inspector component (e.g., `ColorInspector`, `VectorInspector`) for each property type.

It functions as a critical UI component within the editor's inspection subsystem. It relies heavily on injected services like [EditorService](/src/editor/services/editor.service.md) and [SceneTreeService](/src/editor/services/scene-tree.service.md) to access the scene state and notify listeners when changes occur.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ITargetObject` | Interface | Defines the structure for an object being inspected, containing key metadata like `key`, `type`, and `value`. |
| `ITargetProperty` | Interface | Extends `ITargetObject` to specifically define a property, ensuring it includes a `value`. |
| `ObjectInspector` | Class | The main component responsible for rendering the inspector UI, managing property loading, and handling value changes. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component loads properties by iterating over the `_selectedObject.property` object. It uses `getObjectType` to determine the underlying type of each property value (e.g., 'color', 'vector234', 'material'). Properties are then transformed into `ITargetProperty` view models. Changes are handled via `_onPropertyChanged`, which updates the object's property map and emits a `change` event, subsequently calling `loadProperties` to refresh the view. Enum values are pre-processed in the constructor via `convertEnumToObject`.
- **Side Effects:** Mutates the state of the `_selectedObject.property` when `onValueChanged`, `onVectorChanged`, or `onColorChanged` are called. It also interacts with the injected services by calling `this.editorService.onSceneUpdated.emit(scene)` in `updateScene()`.
- **Error Handling:** The `_onPropertyChanged` method includes a guard clause to prevent mutation if `value` is an `Event` instance. The `loadProperties` method gracefully handles cases where `_selectedObject?.property` is undefined by setting `_properties` to an empty array.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [InpectorTogglePanel](/src/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [EditorService](/src/editor/services/editor.service.md), [SceneTreeService](/src/editor/services/scene-tree.service.md), [DropdownItem](/src/app/components/dropdown/dropdown.md), [BooleanInspector](/src/editor/components/inspector-components/boolean-inspector/boolean-inspector.md), [TextInputInspector](/src/editor/components/inspector-components/text-input-inspector/text-input-inspector.md), [VectorInspector](/src/editor/components/inspector-components/vector-inspector/vector-inspector.md), [ColorInspector](/src/editor/inspectors/color-inspector/color-inspector.md), [EnumInspector](/src/editor/inspectors/enum-inspector/enum-inspector.md), [NumberRangeInspector](/src/editor/components/inspector-components/number-range-inspector/number-range-inspector.md), `omega-game-engine`