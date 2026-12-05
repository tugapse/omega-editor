## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| BehaviourInspector | [src/editor/inspectors/behaviour-inspector/behaviour-inspector.ts](/src/editor/inspectors/behaviour-inspector/behaviour-inspector.ts) |

This component is responsible for providing a detailed, interactive inspector panel specifically for managing and viewing the properties of an `EntityBehaviour`. It aggregates various specialized inspector components—such as boolean, text input, and enum selectors—to allow developers to modify the behaviour's configuration directly within the editor interface.

It functions as a specialized view controller within the application's editor architecture. By extending `ObjectInspector`, it inherits core inspection capabilities but overrides logic to specifically handle the properties associated with `EntityBehaviour` types, leveraging components like [BooleanInspector](/editor/components/inspector-components/boolean-inspector/boolean-inspector.md) and [EnumInspector](/../enum-inspector/enum-inspector.md) to render the correct UI elements for different data types.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `BehaviourInspector` | Class | Extends `ObjectInspector` to manage and display properties of an `EntityBehaviour`. |
| `behaviour` | Getter/Setter | Gets or sets the currently selected `EntityBehaviour` instance. Setting this triggers property loading. |
| `onEnumChanged` | Method | Handles changes made to an enum property within the inspector. |
| `onDefaultChanged` | Method | Handles changes made to a standard property (string, number, boolean, etc.) within the inspector. |
| `onRemoveBehaviourRequested` | Method | Initiates the confirmation dialog to remove the associated behaviour from its parent entity. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by defining mappings for various rendering enums (`RenderLayer`, `CullFace`, etc.). It then overrides `loadProperties` to selectively render properties: those defined in `drawingEnums` are rendered as enums, while properties listed in `renderBooleans` are rendered as boolean toggles. It maintains internal arrays, `_renderProperties` and `_renderEnable`, to hold the structured property data for rendering.
- **Side Effects:** Interacts with the network/external state via `ConfirmationService` when `onRemoveBehaviourRequested` is called, which triggers a confirmation dialog. It also mutates the `EntityBehaviour` instance when `onDefaultChanged` is called.
- **Error Handling:** The `onDefaultChanged` method explicitly checks if the incoming `value` is an `Event` instance and returns early if so, preventing potential errors during property assignment.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [editor/components/inpector-toggle-panel/inpector-toggle-panel.ts](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [editor/components/inspector-components/boolean-inspector/boolean-inspector.ts](/editor/components/inspector-components/boolean-inspector/boolean-inspector.md), [editor/components/inspector-components/text-input-inspector/text-input-inspector.ts](/editor/components/inspector-components/text-input-inspector/text-input-inspector.md), [app/components/dropdown/dropdown.ts](/app/components/dropdown/dropdown.md), [app/components/icon/icon.ts](/app/components/icon/icon.md), [app/services/confirmation.service.ts](/app/services/confirmation.service.md), [editor/inspectors/behaviour-inspector/default-inspector/default-inspector.ts](/editor/inspectors/behaviour-inspector/default-inspector/default-inspector.md), [editor/inspectors/behaviour-inspector/enum-inspector/enum-inspector.ts](/editor/inspectors/behaviour-inspector/enum-inspector/enum-inspector.md), [editor/inspectors/behaviour-inspector/object-inspector/object-inspector.ts](/editor/inspectors/behaviour-inspector/object-inspector/object-inspector.md), [editor/inspectors/behaviour-inspector/shader-inspector/shader-inspector.ts](/editor/inspectors/behaviour-inspector/shader-inspector/shader-inspector.md)
