## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| NumberRangeInspector | [editor/components/inspector-components/number-range-inspector/number-range-inspector.ts](/editor/components/inspector-components/number-range-inspector/number-range-inspector.ts) |

This component provides a user interface element for inspecting and modifying a numerical range defined by a `NumberRange` object. It supports two primary interaction modes: direct manipulation via a native HTML slider input, and a "virtual slide" feature allowing the user to drag a label element to adjust the range value.

It functions as a specialized UI component within the editor's inspection panel, responsible for encapsulating the state management, event emission, and rendering logic for range inputs. It communicates changes back to the parent system via the `rangeChange` output event, allowing other parts of the application, such as the main editor state, to react to the updated range.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `label` | Input | String used to display a descriptive label for the range inspector. |
| `range` | Input | The `NumberRange` object whose value is being inspected and modified. |
| `rangeChange` | Output | An event emitter that fires the updated `NumberRange` whenever a change occurs. |
| `startLabelDrag(event: MouseEvent)` | Method | Initiates the drag operation on the label element, setting up global mouse listeners for movement and release. |
| `onSliderChange(event: Event)` | Method | Handles change events originating from the native slider input element. |
| `onInputChange(event: Event)` | Method | Handles input events (e.g., blur or change) originating from the native input box associated with the range. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages state changes through `updateValue`, which ensures that the input value is validated, clamped according to the `range.step`, and then emitted. The virtual drag logic (`handleLabelMove`) calculates the proportional change based on mouse movement across a fixed pixel range (`pixelsForFullRange`) and applies this offset to the current range value.
- **Side Effects:** The component directly mutates the global `document.body` style and classes during label dragging to change the cursor and prevent text selection. It also uses `Renderer2` to listen to global `window` events (`mousemove`, `mouseup`).
- **Error Handling:** The `clampAndRound` method acts as a primary safeguard, ensuring that any calculated value remains within the bounds defined by `this.range.min` and `this.range.max`, and respects the defined `this.range.step`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [omega-game-engine](/omega-game-engine)