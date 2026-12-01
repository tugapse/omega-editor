## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **BehaviourInspector** | [editor/inspectors/behaviour-inspector/behaviour-inspector.ts](/editor/inspectors/behaviour-inspector/behaviour-inspector.ts) |

This component is responsible for providing a detailed, interactive inspection panel for an `EntityBehaviour` object within the editor environment. It aggregates various property inspectors—such as Boolean, Text Input, Enum, and Shader inspectors—to allow users to view and modify the properties of a selected behaviour instance. It specifically handles the rendering logic for properties derived from engine enums like `RenderLayer` and `CullFace`.

Architecturally, `BehaviourInspector` extends [ObjectInspector](/editor/inspectors/object-inspector/object-inspector.md) and serves as a specialized UI component within the editor's inspector system. It relies on services like [ConfirmationService](/src/app/services/confirmation.service.md) for user interaction confirmation and manages the display state based on the `EntityBehaviour` input provided via the `@Input() behaviour` setter.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `behaviour` | Input Setter/Getter | Sets the `EntityBehaviour` object to be inspected, triggering property loading. |
| `onEnumChanged` | Method | Handles changes made to an enum property within the inspector, updating the underlying behaviour object. |
| `onDefaultChanged` | Method | Handles changes made to a standard property (string, number, boolean, etc.), updating the behaviour object. |
| `onRemoveBehaviourRequested` | Method | Initiates a confirmation dialog to allow the user to remove the associated behaviour from its parent entity. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by defining internal maps (`drawingEnums`) to structure engine enums for display. It overrides `loadProperties` to iterate over these enums and a predefined list of boolean properties (`renderBooleans`), transforming raw engine values into structured `ITargetProperty` objects for rendering. State is managed via `_selectedObject` which holds the current behaviour being inspected.
- **Side Effects:** The component interacts with the external state by calling `this.behaviour.parent.removeBehaviour(this.behaviour)` upon user confirmation, which mutates the entity hierarchy managed by the engine. It also uses `ConfirmationService` to trigger UI-driven state changes.
- **Error Handling:** The `onDefaultChanged` method includes a check (`if (value instanceof Event) return;`) to prevent processing if the input value is an `Event` object.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [BooleanInspector](/editor/components/inspector-components/boolean-inspector/boolean-inspector.md), [TextInputInspector](/editor/components/inspector-components/text-input-inspector/text-input-inspector.md), [ObjectInspector](/editor/inspectors/object-inspector/object-inspector.md), [EnumInspector](/editor/inspectors/enum-inspector/enum-inspector.md), [ShaderInspector](/editor/inspectors/shader-inspector/shader-inspector.md), [DefaultInspector](/editor/inspectors/default-inspector/default-inspector.md), [ConfirmationService](/src/app/services/confirmation.service.md)