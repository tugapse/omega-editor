## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **ObjectInspector** | [src/editor/inspectors/object-inspector/object-inspector.ts](/src/editor/inspectors/object-inspector/object-inspector.ts) |

The `ObjectInspector` component is responsible for providing a dynamic, interactive UI panel that allows users to inspect and modify the properties of a selected object within the editor scene. It dynamically reads the properties of the target object, determines their types (e.g., color, vector, number range), and renders the appropriate specialized inspector component for editing.

This component acts as a presentation layer controller within the editor's UI architecture. It consumes the target object via an `@Input()`, manages the state of its properties, and emits change events via `@Output()`. It relies heavily on injected services like [EditorService](/src/editor/services/editor.service.md) and [SceneTreeService](/src/editor/services/scene-tree.service.md) to interact with the underlying scene graph and notify subscribers of updates.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ITargetObject` | Interface | Defines the structure for a target object, including its key, type, and property container. |
| `ITargetProperty` | Interface | Extends `ITargetObject` to specifically represent a property with a defined `value`. |
| `ObjectInspector` | Class | The main component managing object property inspection and editing. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by converting known enums (like `FogType`) into a usable object map. When the `targetObject` input is set, it calls `loadProperties()`, which iterates over the object's properties, filters them based on visibility rules (`isPropertyValid`), and transforms them into `ITargetProperty` view models using `createPropertyViewModel`. Property changes are handled by specific event handlers (`onValueChanged`, `onVectorChanged`, `onColorChanged`) which call `_onPropertyChanged`, updating the object's state and emitting a `change` event.
- **Side Effects:** Mutates the internal state of the `_selectedObject.property` when a value changes. It also interacts with external services by calling `editorService.onSceneUpdated.emit(scene)` via `updateScene()` after a property modification.
- **Error Handling:** The `_onPropertyChanged` method includes a check to prevent emitting events if the `value` is an `Event` instance, suggesting a defensive check against unexpected input types.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:**
    - [InpectorTogglePanel](/src/editor/components/inpector-toggle-panel/inpector-toggle-panel.md)
    - [EditorService](/src/editor/services/editor.service.md)
    - [SceneTreeService](/src/editor/services/scene-tree.service.md)
    - [DropdownItem](/src/app/components/dropdown/dropdown.md)
    - [BooleanInspector](/src/editor/components/inspector-components/boolean-inspector/boolean-inspector.md)
    - [TextInputInspector](/src/editor/components/inspector-components/text-input-inspector/text-input-inspector.md)
    - [VectorInspector](/src/editor/components/inspector-components/vector-inspector/vector-inspector.md)
    - [ColorInspector](/src/editor/inspectors/color-inspector/color-inspector.md)
    - [EnumInspector](/src/editor/inspectors/enum-inspector/enum-inspector.md)
    - [NumberRangeInspector](/src/editor/components/inspector-components/number-range-inspector/number-range-inspector.md)