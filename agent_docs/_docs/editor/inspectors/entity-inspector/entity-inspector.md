## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EntityInspector** | [src/editor/inspectors/entity-inspector/entity-inspector.ts](/src/editor/inspectors/entity-inspector/entity-inspector.ts) |

This component is responsible for providing a detailed, interactive inspection panel for a selected `SceneEntity` within the editor environment. Its primary function is to dynamically read the properties of the target entity, map them to displayable targets, and provide UI controls for modifying these properties in real-time. It manages the display of various entity attributes, including transform data, physics properties, and custom behaviors.

As a specialized extension of [ObjectInspector](/src/editor/inspectors/object-inspector/object-inspector.md), the `EntityInspector` acts as a high-level UI controller within the editor architecture. It integrates several specialized inspectors, such as [TransformInspector](/src/editor/inspectors/transform-inspector/transform-inspector.md), [PhysicsInspector](/src/editor/inspectors/physics-inspector/physics-inspector.md), and [BehaviourInspector](/src/editor/inspectors/behaviour-inspector/behaviour-inspector.md), to present a comprehensive view of the entity's state to the user.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EntityInspector` | Class | Extends `ObjectInspector`. Manages the display and modification of properties for a `SceneEntity`. |
| `targetEntity` | Input | Setter for the `SceneEntity` to be inspected. Triggers property preparation upon assignment. |
| `excludeProperties` | Input | Array of property names that should be ignored during property enumeration and display. |
| `onDefaultChanged` | Method | Throws an error, indicating this method is not implemented by the subclass. |
| `onNameChanged` | Method | Updates the `name` property of the entity and triggers a scene update. |
| `onTagChanged` | Method | Updates the `tag` property of the entity. |
| `onBehaviourSelected` | Method | Instantiates and adds a selected `EntityBehaviour` to the target entity. |
| `onEnumChange` | Method | Updates an entity property when an enum selection is changed via a dropdown. |
| `onDefaultChanged` | Method | Updates an entity property when a generic default value is changed. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by setting up internal mappings for enums. When the `targetEntity` input is set, it calls `prepareProperties`, which iterates over the entity's keys, filters them using `isPropertyValid`, and maps them into `ITargetProperty` objects, determining if the property is an enum or a standard object type. Property modifications are handled by overriding `onValueChanged` and `onColorChanged`, which directly mutate the entity and request a canvas resize via `editorService`. The behavior selection logic uses `ObjectInstanciator` to dynamically create instances of behaviours based on metadata.
- **Side Effects:** Mutates the state of the `SceneEntity` (`this.entity[key] = value`). Interacts with external services via `this.editorService` to request canvas resizing and emit scene update events.
- **Error Handling:** Raises an `Error` in `onDefaultChange` if called. It includes checks (`if (!this.entity) return;`) to prevent runtime errors when attempting to modify properties on an unassigned entity.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common`
- **Internal:** [InpectorTogglePanel](/src/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [TransformInspector](/src/editor/inspectors/transform-inspector/transform-inspector.md), [ObjectInspector](/src/editor/inspectors/object-inspector/object-inspector.md), [BehaviourInspector](/src/editor/inspectors/behaviour-inspector/behaviour-inspector.md), [Toggle](/src/app/components/toggle/toggle.md), [Icon](/src/app/components/icon/icon.md), [AddBehaviourMenuComponent](/src/editor/components/add-behaviour-menu/add-behaviour-menu.md), [CommonModule](/src/app/common/common.module.ts), [DefaultInspector](/src/editor/inspectors/default-inspector/default-inspector.md), [TextInputInspector](/src/editor/components/inspector-components/text-input-inspector/text-input-inspector.md), [TerrainInspector](/src/editor/inspectors/terrain-inspector/terrain-inspector.md), [PhysicsInspector](/src/editor/inspectors/physics-inspector/physics-inspector.md)