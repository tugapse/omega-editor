## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **DefaultInspector** | [editor/inspectors/default-inspector/default-inspector.ts](/editor/inspectors/default-inspector/default-inspector.ts) |

This component serves as the primary aggregation point for displaying and editing various types of properties associated with a target object within the editor interface. Its main responsibility is to dynamically render the correct input component (e.g., text field, color picker, boolean toggle) based on the data type of the property being inspected.

It functions as a controller/view component within the editor architecture. It receives property definitions via the `ITargetProperty` input and emits changes through the `change` output, coordinating updates across specialized inspector components like [BooleanInspector](/editor/components/inspector-components/boolean-inspector/boolean-inspector.md) and [ColorInspector](/editor/inspectors/default-inspector/color-inspector/color-inspector.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `DefaultInspector` | Class | Manages the display and modification of a single target property. |
| `item` | Input | The `ITargetProperty` object representing the property to be inspected. |
| `label` | Getter | Returns a human-readable label for the property, falling back to the property key if no specific label is defined in `LABELS`. |
| `change` | Output | Emits the new value of the property after modification. |
| `onValueChanged` | Method | Handles changes for string or number properties, updating the underlying target object. |
| `onVectorChanged` | Method | Handles changes for vector properties (Vector2, Vector3, Vector4), updating the underlying target object. |
| `onColorChanged` | Method | Handles changes for color properties, updating the underlying target object. |
| `onEnumChange` | Method | Handles selection changes for enum properties, updating the underlying target object. |
| `onRangeChange` | Method | Handles changes for number range properties, updating the underlying target object. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component uses a centralized private method, `_onPropertyChanged`, to abstract the process of updating the target object's value and emitting the change event. It delegates specific input handling (text, vector, color, etc.) to specialized methods which ultimately call `_onPropertyChanged`.
- **Side Effects:** Mutates the state of the `ITargetObject` passed via the `item` input and emits events via the `change` output.
- **Error Handling:** Explicitly ignores events that are instances of `Event` within `_onPropertyChanged`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [BooleanInspector](/editor/components/inspector-components/boolean-inspector/boolean-inspector.md), [TextInputInspector](/editor/components/inspector-components/text-input-inspector/text-input-inspector.md), [VectorInspector](/editor/components/inspector-components/vector-inspector/vector-inspector.md), [ColorInspector](/editor/inspectors/default-inspector/color-inspector/color-inspector.md), [EnumInspector](/editor/inspectors/default-inspector/enum-inspector/enum-inspector.md), [NumberRangeInspector](/editor/components/inspector-components/number-range-inspector/number-range-inspector.md), [app/components/dropdown/dropdown.ts](/app/components/dropdown/dropdown.ts)
