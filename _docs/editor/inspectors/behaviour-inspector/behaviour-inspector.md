## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **BehaviourInspector** | [editor/inspectors/behaviour-inspector/behaviour-inspector.ts](/editor/inspectors/behaviour-inspector/behaviour-inspector.ts) |

The `BehaviourInspector` component is responsible for providing a detailed, interactive UI panel to inspect and modify the properties of an `EntityBehaviour` instance within the editor environment. It aggregates various specialized inspector components—such as `BooleanInspector`, `TextInputInspector`, and `EnumInspector`—to render properties based on the type of data they hold.

This component functions as a specialized UI controller within the editor's inspector system. It extends `ObjectInspector` and relies on services like [ConfirmationService](/src/app/services/confirmation.service.md) to manage user interactions, while utilizing types and structures defined in [omega-game-engine](/omega-game-engine.md) to correctly interpret and display rendering and entity properties.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `BehaviourInspector` | Class | Extends `ObjectInspector` to provide specialized inspection logic for `EntityBehaviour` objects. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by defining internal maps (`drawingEnums`) to process various rendering enums from `omega-game-engine`. When the `behaviour` input is set, `loadProperties` is called, which iterates over these enums and predefined boolean properties (`renderBooleans`). It constructs `ITargetProperty` objects for rendering, distinguishing between 'enum' and 'boolean' types. User interactions trigger updates to the underlying `this.behaviour` object.
- **Side Effects:** Mutates the state of the `EntityBehaviour` object when `onDefaultChanged` or `onEnumChanged` methods are called. It also interacts with the [ConfirmationService](/src/app/services/confirmation.service.md) to potentially mutate the parent object's state via `this.behaviour.parent.removeBehaviour(this.behaviour)` upon user confirmation.
- **Error Handling:** It includes a check in `onDefaultChanged` to ignore events if the `value` is an instance of `Event`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [BooleanInspector](/editor/components/inspector-components/boolean-inspector/boolean-inspector.md), [TextInputInspector](/editor/components/inspector-components/text-input-inspector/text-input-inspector.md), [DropdownItem](/src/app/components/dropdown/dropdown.md), [Icon](/src/app/components/icon/icon.md), [ConfirmationService](/src/app/services/confirmation.service.md), [DefaultInspector](/editor/inspectors/default-inspector/default-inspector.md), [EnumInspector](/editor/inspectors/enum-inspector/enum-inspector.md), [ObjectInspector](/editor/inspectors/object-inspector/object-inspector.md), [ShaderInspector](/editor/inspectors/shader-inspector/shader-inspector.md)