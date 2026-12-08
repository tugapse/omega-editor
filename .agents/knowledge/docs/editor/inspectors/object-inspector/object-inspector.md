## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ObjectInspector | /editor/inspectors/object-inspector/object-inspector.ts |

This component is responsible for displaying and allowing modification of the properties of a selected object within the editor environment. It acts as a centralized interface where developers can inspect and tune various attributes of an entity, such as color, transformation, or material settings. Its primary function is to bridge the gap between the object's internal data structure and the user interface controls.

The `ObjectInspector` serves as a core UI component within the editor architecture. It consumes a target object via its `targetObject` input and utilizes injected services like [EditorService](/editor/services/editor.service.md) and [SceneTreeService](/editor/services/scene-tree.service.md) to manage state and notify the broader application of changes. It relies on various specialized inspector components for rendering specific data types.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ITargetObject` | Interface | Defines the structure for an object being inspected, including its key, type, and associated properties. |
| `ITargetProperty` | Interface | Extends `ITargetObject` to specifically represent a property within the object, including its current value. |
| `ObjectInspector` | Class | The main component class responsible for managing the inspection view. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component loads properties by iterating over the keys of the object's property map (`_selectedObject.property`). It filters these keys based on visibility rules (`isPropertyValid`), determines the appropriate data type for each property (`getObjectType`), and constructs a view model (`createPropertyViewModel`). Changes made via event handlers trigger an update to the object's property map and emit a `change` event.
- **Side Effects:** Interacts with the external state managed by [EditorService](/editor/services/editor.service.md) by calling `updateScene()` to notify subscribers of scene updates. It emits the `change` event on the component instance.
- **Error Handling:** The `_onPropertyChanged` method includes a check to prevent emitting events if the value being set is an `Event` instance.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [EditorService](/editor/services/editor.service.md), [SceneTreeService](/editor/services/scene-tree.service.md), [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [DropdownItem](/app/components/dropdown/dropdown.md)
