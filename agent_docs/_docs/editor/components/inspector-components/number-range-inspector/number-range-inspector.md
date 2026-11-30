## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **NumberRangeInspector** | [editor/components/inspector-components/number-range-inspector/number-range-inspector.ts](/editor/components/inspector-components/number-range-inspector/number-range-inspector.ts) |

This component is responsible for providing a user interface element to visualize and modify a numerical range (`NumberRange`). It supports two primary interaction modes: a native HTML slider/input box for direct value entry, and a custom "virtual slide" feature allowing users to drag the label to adjust the value proportionally across a defined range.

It functions as a specialized UI component within the editor's inspection panel, acting as a controlled view for the `NumberRange` data model. It communicates changes back to the parent system via the `rangeChange` output event, ensuring the underlying data structure is updated when the user interacts with the inspector.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `label` | Input | String used to display a descriptive label for the range inspector. |
| `range` | Input | The `NumberRange` object whose value is being inspected and modified. |
| `rangeChange` | Output | Emits the updated `NumberRange` object whenever the value is changed by the user. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages state changes through three mechanisms: native input events (`onSliderChange`, `onInputChange`), and custom mouse events (`startLabelDrag`, `handleLabelMove`). The `handleLabelMove` logic calculates a proportional change based on mouse movement relative to a fixed pixel span (200 pixels) and the total range span. All state updates are wrapped within `NgZone.run()` to ensure Angular change detection is triggered correctly. The `clampAndRound` method enforces constraints based on `range.min`, `range.max`, and `range.step`.
- **Side Effects:** The component directly mutates the global `document.body` style and classes during label dragging to control the cursor and prevent text selection. It also subscribes to global `mousemove` and `mouseup` events on the `window` object.
- **Error Handling:** The component uses `isNaN(value)` checks before updating the range value. It ensures that the value remains within the bounds defined by `range.min` and `range.max` using `Math.max` and `Math.min` within `clampAndRound`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** `omega-game-engine`