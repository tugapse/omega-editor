## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ColorInspector | /editor/inspectors/color-inspector/color-inspector.ts |

This component is responsible for providing a user interface to inspect, select, and modify a specific color value within the editor environment. It encapsulates the logic for displaying color inputs (R, G, B, A) and managing the state of the currently selected color, allowing for user interaction via a color picker.

It functions as a dedicated UI component within the editor's inspection panel architecture. It utilizes the [ColorPickerComponent](/src/app/components/color-picker/color-picker.md) for color selection and the [InpectorTogglePanel](/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md) for structural presentation, emitting changes back to the parent context via the `colorChange` output.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| ColorInspector | Class | Manages the color inspection UI. Accepts `label` (string) and `selectedColor` (Color) as inputs, and emits `colorChange` (Color) upon modification. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by reading the initial color values from `selectedColor` and populating internal string representations (`r`, `g`, `b`, `a`). It exposes a `textColor` getter that calculates the appropriate high-contrast text color based on the luminance of the `selectedColor` using a YIQ formula. The `onColorChanged` method updates the component's internal state and emits the new color via the `colorChange` event after receiving data from the color picker.
- **Side Effects:** None.
- **Error Handling:** The `textColor` getter includes a check (`if (!this.selectedColor)`) to prevent errors if the color object is null or undefined, defaulting to white text.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [ColorPickerComponent](/src/app/components/color-picker/color-picker.md), [InpectorTogglePanel](/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md), `omega-game-engine`