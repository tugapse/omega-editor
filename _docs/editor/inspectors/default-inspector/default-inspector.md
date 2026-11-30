## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| DefaultInspector | [editor/inspectors/default-inspector/default-inspector.ts](/editor/inspectors/default-inspector/default-inspector.ts) |

This component serves as the primary, catch-all inspector within the editor environment, designed to render the appropriate UI controls based on the type of property being inspected. Its main responsibility is to receive a target property (`ITargetProperty`) and manage the display and modification of its value through various specialized inspector components.

It functions as a central UI component within the editor's presentation layer. It orchestrates the display of specialized inspectors—such as [BooleanInspector](/editor/components/inspector-components/boolean-inspector/boolean-inspector.md), [ColorInspector](/editor/components/inspector-components/color-inspector/color-inspector.md), and [TextInputInspector](/editor/components/inspector-components/text-input-inspector/text-input-inspector.md)—to allow users to interactively modify the underlying data model represented by the `ITargetObject`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| DefaultInspector | Class | Manages the inspection and modification of a target property. Accepts `ITargetProperty` via `@Input()` and emits changes via `@Output()`. |
| onValueChanged | Method | Handles value changes for properties that accept string, number, boolean, or NumberRange types. |
| onVectorChanged | Method | Handles value changes for vector types (Vector4, Vector3, Vector2). |
| onColorChanged | Method | Handles value changes for Color types. |
| onEnumChange | Method | Handles value changes for enumerated properties using a `DropdownItem`. |
| onRangeChange | Method | Handles value changes for properties managed by a NumberRange component. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component uses a private method, `_onPropertyChanged`, as a central handler. This method updates the `value` of the input `ITargetProperty` and emits the new value through the `change` event emitter, ensuring that changes propagate up the component tree. Specific handlers (`onValueChanged`, `onVectorChanged`, etc.) delegate to this central method based on the data type received.
- **Side Effects:** The component mutates the state of the bound `ITargetProperty` object (`this.item.value = value`) and emits events, which constitutes an interaction with the application's state management system.
- **Error Handling:** The `_onPropertyChanged` method includes a check to immediately return if the incoming `value` is an instance of `Event`, preventing potential issues with event objects being assigned as property values.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [BooleanInspector](/editor/components/inspector-components/boolean-inspector/boolean-inspector.md), [TextInputInspector](/editor/components/inspector-components/text-input-inspector/text-input-inspector.md), [VectorInspector](/editor/components/inspector-components/vector-inspector/vector-inspector.md), [ColorInspector](/editor/components/inspector-components/color-inspector/color-inspector.md), [EnumInspector](/editor/components/inspector-components/enum-inspector/enum-inspector.md), [NumberRangeInspector](/editor/components/inspector-components/number-range-inspector/number-range-inspector.md), [/src/app/components/dropdown/dropdown.md]