## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ColorInspector | [src/editor/inspectors/color-inspector/color-inspector.ts](/src/editor/inspectors/color-inspector/color-inspector.ts) |

This component is responsible for providing a user interface to inspect, select, and manipulate a specific color value within the editor environment. It encapsulates the logic for displaying the current color, allowing user interaction via a color picker, and emitting the resulting color change back to the parent system.

It functions as a specialized UI component within the editor's inspection panel architecture. It relies on the [ColorPickerComponent](/src/app/components/color-picker/color-picker.md) for the actual color selection mechanism and the [InpectorTogglePanel](/src/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md) for structural integration within the editor interface.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| ColorInspector | Class | Manages the color selection UI, accepts initial color via `@Input() selectedColor`, and emits changes via `@Output() colorChange`. |
| label | Input | A string used to label the inspector component, defaulting to 'Color inspector'. |
| selectedColor | Input | The current `Color` object being inspected and edited. |
| colorChange | Output | An `EventEmitter` that emits the updated `Color` object when the user selects a new color. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by reading the input `selectedColor` and updating internal string representations (R, G, B, A). It exposes a `textColor` getter that uses the YIQ formula to determine if the background color is light or dark, returning a high-contrast text color ('#111827' or '#f9fafb') accordingly. When a color change event is received from the color picker, it updates the internal state and emits the new color.
- **Side Effects:** None. The component manages internal state based on inputs and emits events, but does not interact with the network or filesystem.
- **Error Handling:** The `textColor` getter includes a check (`if (!this.selectedColor)`) to prevent errors if the color object is null or undefined, defaulting to white text.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [ColorPickerComponent](/src/app/components/color-picker/color-picker.md), [InpectorTogglePanel](/src/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md), `omega-game-engine`