## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ThemeSelector | [editor/components/theme-selector/theme-selector.ts](/editor/components/theme-selector/theme-selector.ts) |

This component is responsible for providing a user interface mechanism to select and apply different visual themes to the application. It manages a predefined list of available themes, each associated with a specific CSS class name. Its primary function is to change the global appearance of the application based on the user's selection.

This component acts as a presentation layer element within the application's UI structure. It utilizes the [DropdownComponent](/app/components/dropdown/dropdown.md) to present theme options and interacts directly with the global `document.body` to apply the selected theme class. It also persists the user's choice using `localStorage`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `setTheme(newThemeClass: string)` | Method | Applies the provided CSS class name to the `document.body`, changing the application's visual theme. |
| `onItemSetected($event: DropdownItem)` | Method | Handles the event when a dropdown item is selected. It applies the theme, updates the internal state, and saves the selection to local storage. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by reading a saved theme from `localStorage` or defaulting to the first available theme. It maps internal theme data objects into `DropdownItem` structures. The `setTheme` method directly manipulates the `className` property of the global `document.body`.
- **Side Effects:** Reads from and writes to `localStorage` to persist the theme selection. It mutates the global `document.body` element's class list.
- **Error Handling:** The constructor uses the non-null assertion operator (`!`) when finding the saved theme, implying that if `localStorage` returns an unexpected value, the application might crash during initialization.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [app/components/dropdown/dropdown.ts](/app/components/dropdown/dropdown.md)
