## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **TextInputInspector** | [editor/components/inspector-components/text-input-inspector/text-input-inspector.ts](/editor/components/inspector-components/text-input-inspector/text-input-inspector.ts) |

This component provides a specialized, reusable UI element for displaying and editing text or numeric input values within an inspector panel. It handles both standard text input via keyboard events and specialized numeric input via mouse dragging, allowing for fine-grained control over the displayed value.

It functions as a presentation and input control layer within the application's UI structure. It receives configuration and data via `@Input()` properties and communicates changes back to its parent component via the `@Output()` event emitter, integrating it into the broader data flow managed by parent components like [Component Name](/path/from/manifest.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TextInputInspector` | Class | Component responsible for rendering and managing text/numeric input state. |
| `label` | Input | The descriptive label displayed alongside the input field. |
| `value` | Input | The current string or number value held by the input. |
| `isNumber` | Input | Boolean flag determining if the input should be treated as a number. |
| `dragScale` | Input | Scaling factor applied when modifying the value via drag events. |
| `numberDecimals` | Input | The precision (number of decimal places) to use when handling numeric inputs. |
| `change` | Output | Emits the updated value (`string | number`) whenever the input changes. |
| `onChange` | Method | Handles standard input events, updating `this.value` and emitting `change`. |
| `onDrag` | Method | Handles drag events, calculating a new numeric value based on delta and scale, and emitting `change`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages two primary input modes: standard text input via `onChange`, which updates the value directly, and drag-based numeric input via `onDrag`. In numeric mode, `onDrag` calculates the new value by adding the scaled delta (`$event.deltaX * this.dragScale`) to the current value, ensuring the result is fixed to `this.numberDecimals`.
- **Side Effects:** None. The component manages internal state changes based on user input and emits events; it does not interact with the network or filesystem.
- **Error Handling:** The `onChange` method uses type assertion (`as any`) when accessing `$event.target.value` and relies on `Number()` conversion for numeric inputs, which handles invalid string inputs by coercing them to `NaN` if necessary.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [DragHandleDirective](/editor/directives/mouse-drag.directive.md)