## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TextInputInspector | [editor/components/inspector-components/text-input-inspector/text-input-inspector.ts](/editor/components/inspector-components/text-input-inspector/text-input-inspector.ts) |

This component provides a reusable, configurable input field designed to display and allow modification of a specific value within an editor context. It supports both standard text input and numerical input, offering specialized handling for numeric types, including drag-based adjustments.

It functions as a presentation and interaction layer within the editor's inspection panel. It consumes configuration via `@Input()` properties and reports changes back to its parent component via the `@Output() change` event, integrating it into the broader UI component architecture.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| TextInputInspector | Class | Component responsible for rendering a configurable text or number input field. |
| label | Input | The descriptive label displayed alongside the input field. |
| value | Input | The current string or number value displayed in the input. |
| isNumber | Input | Boolean flag determining if the input should be treated as a numeric field. |
| dragScale | Input | Scaling factor applied when adjusting the value via drag events. |
| numberDecimals | Input | The precision (number of decimal places) to use when formatting numeric values. |
| change | Output | Emits the new value (`string | number`) whenever the input is modified, either via typing or dragging. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages two primary input mechanisms: standard DOM event handling (`onChange`) for typed input, and custom drag event handling (`onDrag`) for continuous value adjustment. If `isNumber` is true, `onDrag` calculates the new value by applying the delta (scaled by `dragScale`) to the current value, ensuring the result is fixed to `numberDecimals` before emitting the change.
- **Side Effects:** None. The component only emits events based on user interaction within its scope.
- **Error Handling:** Type casting is used (`($event.target as any).value`) to access the input value, which assumes the event target is a valid input element.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [DragHandleDirective](/editor/directives/mouse-drag.directive.md)