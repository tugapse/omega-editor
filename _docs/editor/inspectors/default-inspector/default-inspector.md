## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| DefaultInspector | [editor/inspectors/default-inspector/default-inspector.ts](/editor/inspectors/default-inspector/default-inspector.ts) |

This component serves as the primary UI inspector for displaying and allowing modification of properties associated with a target object within the editor environment. It aggregates various specialized inspector components—such as `BooleanInspector`, `TextInputInspector`, `ColorInspector`, etc.—to handle different data types present in the target object's properties.

Architecturally, `DefaultInspector` acts as a presentation layer component, consuming an `ITargetProperty` via an `@Input()`. It manages the state changes originating from its child inspectors and emits a unified `change` event containing the updated value, allowing the parent system to persist or react to the modifications made to the target object.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `DefaultInspector` | Class | Manages the display and modification of a single `ITargetProperty`. Exposes `item` input and `change` output. |
| `label` | Getter | Returns a human-readable label for the property, falling back to the property key if a specific label is not defined in `LABELS`. |
| `change` | EventEmitter | Emits the final modified value of the property after user interaction. |
| `onValueChanged` | Method | Handles changes for properties that accept string, number, or boolean values. |
| `onVectorChanged` | Method | Handles changes for vector properties (`Vector4`, `Vector3`, `Vector2`). |
| `onColorChanged` | Method | Handles changes for `Color` properties. |
| `onEnumChange` | Method | Handles changes for enumerated properties using a `DropdownItem`. |
| `onRangeChange` | Method | Handles changes for properties managed by a `NumberRange`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component uses a private method, `_onPropertyChanged`, to centralize the logic for updating the `ITargetProperty`'s value and emitting the change event. It dynamically determines the appropriate handler (`onValueChanged`, `onVectorChanged`, etc.) based on the property type provided by the input. The `label` getter provides a simple lookup mechanism using the `LABELS` constant.
- **Side Effects:** Mutates the `value` property of the input `ITargetProperty` (`this.item.value = value;`) and emits events (`this.change.emit(value);`), which constitutes external state mutation within the application context.
- **Error Handling:** It explicitly checks if the incoming `value` is an instance of `Event` and returns early if it is, preventing erroneous state updates from DOM events.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:**
    - [BooleanInspector](/editor/components/inspector-components/boolean-inspector/boolean-inspector.md)
    - [TextInputInspector](/editor/components/inspector-components/text-input-inspector/text-input-inspector.md)
    - [VectorInspector](/editor/components/inspector-components/vector-inspector/vector-inspector.md)
    - [Color](/omega-game-engine.md)
    - [NumberRange](/omega-game-engine.md)
    - [Vector2](/omega-game-engine.md)
    - [Vector3](/omega-game-engine.md)
    - [Vector4](/omega-game-engine.md)
    - [DropdownItem](/src/app/components/dropdown/dropdown.md)
    - [ColorInspector](/editor/inspectors/color-inspector/color-inspector.md)
    - [EnumInspector](/editor/inspectors/enum-inspector/enum-inspector.md)
    - [NumberRangeInspector](/editor/components/inspector-components/number-range-inspector/number-range-inspector.md)
    - [ITargetObject](/editor/object-inspector/object-inspector.md)
    - [ITargetProperty](/editor/object-inspector/object-inspector.md)