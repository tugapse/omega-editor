## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **ColorPickerComponent** | [app/components/color-picker/color-picker.ts](/app/components/color-picker/color-picker.ts) |

This component provides a comprehensive, interactive color selection interface. It allows users to select a color using a visual color area, a hue slider, and an alpha slider, translating user input into various color models (RGBA, Hex, CMYK, HSL). Its primary responsibility is to manage the state of the selected color across these different representations and emit changes when the user interacts with the controls.

Architecturally, `ColorPickerComponent` functions as a sophisticated UI component responsible for user interaction and state transformation. It utilizes Angular's lifecycle hooks and event emitters to communicate the final color state to its parent components, potentially integrating with other state management or display components within the application.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `color` | Input | Binds an initial color object `{ r: number, g: number, b: number, a: number }` to the component, triggering initial state calculations. |
| `colorChange` | Output | Emits an event containing the current color in both RGBA and Hex formats upon change. |
| `hue` | Public Property | Holds the current hue value in degrees (0-360). |
| `saturation` | Public Property | Holds the current saturation value (0-1). |
| `value` | Public Property | Holds the current value/brightness (0-1). |
| `alpha` | Public Property | Holds the current alpha transparency value (0-1). |
| `rgba` | Public Property | The current color represented in RGBA format. |
| `rgb255` | Public Property | The current color represented in 8-bit RGB format. |
| `hex` | Public Property | The current color represented as a hexadecimal string (e.g., '#RRGGBB'). |
| `cmyk` | Public Property | The current color represented in CMYK format (percentages). |
| `hsl` | Public Property | The current color represented in HSL format (degrees/percentages). |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages color state by synchronizing four primary parameters: Hue, Saturation, Value, and Alpha. User interactions (mouse down/move on color area, hue slider, or alpha slider) update these parameters. The `updateAllColors` method then performs sequential mathematical conversions (HSV $\to$ RGB $\to$ Hex, RGB $\to$ CMYK, RGB $\to$ HSL) to maintain consistency across all public properties. ResizeObserver is used to dynamically adjust pointer positions when the component container dimensions change.
- **Side Effects:** The component interacts with the DOM via `ElementRef` to position visual pointers (`colorPointer`, `huePointer`, `alphaPointer`) based on calculated coordinates. It also uses `NgZone` to ensure that event handling logic runs within Angular's change detection context.
- **Error Handling:** The component includes checks (e.g., `if (!value) return;` in the setter, and checks for element dimensions before updating pointers) to gracefully handle null inputs or zero-sized containers, preventing runtime errors during calculations or DOM manipulation.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None