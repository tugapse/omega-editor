## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **ColorPickerComponent** | [app/components/color-picker/color-picker.ts](/app/components/color-picker/color-picker.ts) |

This component is responsible for providing a visual, interactive color selection interface. It allows users to select a color by manipulating color models (RGB, HSV, HSL) through visual controls like a color area, a hue slider, and an alpha slider. Its primary function is to translate user interaction coordinates into precise color values and emit these changes to the parent component.

Architecturally, this component functions as a specialized UI component within the application's presentation layer. It manages its internal state (hue, saturation, value, alpha) and exposes the final color data via the `colorChange` output event, allowing consuming components to react to color selections.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `color` | Input | Setter for the component's color, accepting an object `{ r: number, g: number, b: number, a: number }`. Updates internal state and triggers color recalculations upon setting. |
| `colorChange` | Output | Emits an event containing the selected color in both RGBA format and Hex string format: `{ rgba: { r: number, g: number, b: number, a: number }, hex: string }`. |
| `hue` | Public Property | Current hue value in degrees (0-360). |
| `saturation` | Public Property | Current saturation value (0-1). |
| `value` | Public Property | Current value/brightness value (0-1). |
| `alpha` | Public Property | Current alpha/opacity value (0-1). |
| `rgba` | Public Property | The current color represented in RGBA format. |
| `rgb255` | Public Property | The current color represented in RGB format (0-255). |
| `hex` | Public Property | The current color represented as a hexadecimal string (e.g., '#RRGGBB'). |
| `cmyk` | Public Property | The current color represented in CMYK format (percentages). |
| `hsl` | Public Property | The current color represented in HSL format. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component relies on several mathematical conversion functions (e.g., `rgb01ToHsv`, `hsvToRgb01`, `rgb255ToHex`) to maintain consistency between different color models. User interaction triggers updates to saturation, value, hue, or alpha based on mouse/touch coordinates relative to the respective visual areas. A `ResizeObserver` is implemented to dynamically recalculate pointer positions whenever the dimensions of the color area or hue slider change.
- **Side Effects:** Interacts with the DOM via `@ViewChild` elements to read dimensions and set pointer positions. It uses `NgZone` to ensure that DOM manipulation and state updates triggered by global event listeners (`@HostListener`) are processed within Angular's change detection cycle.
- **Error Handling:** Input setters handle null/undefined values gracefully by returning early. Pointer position updates include checks (`if (!this.colorArea || !this.colorArea.nativeElement.clientWidth)`) to prevent runtime errors if DOM elements are not yet available or have zero dimensions.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None found in the MANIFEST.