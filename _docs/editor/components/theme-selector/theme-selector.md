## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **ThemeSelector** | [src/editor/components/theme-selector/theme-selector.ts](/src/editor/components/theme-selector/theme-selector.ts) |

This component is responsible for providing a user interface mechanism to select and apply different visual themes to the editor application. It manages a predefined list of available themes, mapping display names to specific CSS class identifiers. Its primary function is to react to user selection and update the application's global styling accordingly.

The `ThemeSelector` acts as a presentation layer component within the UI structure. It utilizes the `DropdownComponent` for user interaction and interacts with the global `document.body` element to apply the selected theme class. It also persists the user's theme preference using `localStorage`, ensuring state persistence across sessions.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ThemeSelector` | Class | Manages the theme selection logic, initializes the theme based on stored preferences, and applies the chosen theme class to the document body. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by reading a theme preference from `localStorage`. It then maps internal theme data into `DropdownItem` structures. Upon initialization, it sets the body class to the saved theme. The `onItemSetected` method triggers the theme change by setting the body class and updates `localStorage` with the new selection.
- **Side Effects:** Reads from and writes to `localStorage`. Mutates the global `document.body.className`.
- **Error Handling:** Relies on the non-null assertion operator (`!`) when finding the `selectedItem` from `localStorage`, assuming a valid theme will always be found or defaulting behavior is acceptable.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [src/app/components/dropdown/dropdown](/src/app/components/dropdown/dropdown.md)