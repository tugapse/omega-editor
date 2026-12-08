## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ColorInspector | [editor/inspectors/color-inspector/color-inspector.ts](/editor/inspectors/color-inspector/color-inspector.ts) |

This component is responsible for providing a user interface element within the editor that allows users to select and inspect specific color values. It encapsulates the logic for displaying color inputs, calculating visual properties like high-contrast text colors, and emitting changes when the color selection is modified.

It functions as a specialized inspector component, fitting into the application's UI layer. It consumes color data via the `selectedColor` input and communicates changes back up the component tree using the `colorChange` output, integrating with the color selection mechanism provided by [app/components/color-picker/color-picker.md](/app/components/color-picker/color-picker.ts.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `label` | Input | The descriptive label displayed for the color inspector component. |
| `selectedColor` | Input | The current `Color` object whose properties are being inspected and edited. |
| `colorChange` | Output | An event emitter that fires the updated `Color` object whenever a change occurs within the inspector. |
| `textColor` | Getter | Calculates and returns the appropriate text color (either dark or light) based on the luminance of the `selectedColor` background using the YIQ formula. |
| `onColorChanged` | Method | Handles the event emitted by the color picker, updating the internal state strings and emitting the new `Color` object. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by reading the initial R, G, B, and A values from the `selectedColor` input and storing them as local string representations. The `textColor` getter implements the YIQ formula to determine contrast. The `onColorChanged` method updates the internal state and emits the new color upon user interaction with the color picker.
- **Side Effects:** None. The component manages internal state derived from inputs and emits events, but does not interact with the network, filesystem, or global mutable state outside of Angular's change detection mechanism.
- **Error Handling:** The `textColor` getter includes a check (`if (!this.selectedColor)`) to prevent errors if the input color is null or undefined, defaulting to white (`#ffffff`).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [app/components/color-picker/color-picker.ts](/app/components/color-picker/color-picker.ts.md)
