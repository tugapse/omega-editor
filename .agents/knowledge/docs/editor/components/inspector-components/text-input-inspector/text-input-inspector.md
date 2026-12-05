## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TextInputInspector | [editor/components/inspector-components/text-input-inspector/text-input-inspector.ts](/editor/components/inspector-components/text-input-inspector/text-input-inspector.ts) |

This component is responsible for rendering a configurable text input field within an editor's inspector panel. It manages the display and capture of user input, allowing the user to modify a specific value associated with an editor element. It supports both standard text input and numeric input, offering fine-grained control over decimal precision for number fields.

It functions as a presentation and input handling component within the application's UI layer. It receives configuration via `@Input()` properties and communicates changes back to its parent component using the `@Output()` event emitter, which is crucial for updating the underlying data model managed elsewhere in the application.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TextInputInspector` | Class | Component responsible for rendering and handling text/number input in the inspector. |
| `label` | Input | The descriptive label displayed next to the input field. |
| `value` | Input | The current string or number value displayed in the input field. |
| `isNumber` | Input | Boolean flag determining if the input should be treated and parsed as a number. |
| `dragScale` | Input | A scaling factor applied when input is modified via drag events. |
| `numberDecimals` | Input | The number of decimal places to retain when the input is numeric. |
| `change` | Output | Emits the new value (`string | number`) whenever the input changes. |
| `onChange` | Method | Handles standard input change events, updating the internal value and emitting the change event. |
| `onDrag` | Method | Handles drag events, calculating a new numeric value based on delta and scale, and emitting the change event if `isNumber` is true. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component handles two primary input mechanisms: standard DOM events via `onChange` and drag events via `onDrag`. `onChange` parses the input based on the `isNumber` flag. `onDrag` calculates a new value by adding the scaled delta to the current value, ensuring the result is rounded to `numberDecimals` if `isNumber` is true.
- **Side Effects:** None. The component only reads inputs and emits output events; it does not interact with the filesystem, network, or global state outside of its component lifecycle.
- **Error Handling:** The `onChange` method uses type assertion (`as any`) when accessing `$event.target.value` to handle the input value retrieval. The `onDrag` method uses `+this.value || 0` to safely coerce the current value to a number before calculation.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [editor/directives/mouse-drag.directive.ts](/editor/directives/mouse-drag.directive.ts)
