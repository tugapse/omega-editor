## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| HomeMenu | /app/components/home/project-dialogs/home-menu.ts |

This component is responsible for rendering a context-sensitive menu, typically displayed upon a right-click or via a dedicated menu button. Its primary function is to present a list of actionable items (`HomeMenuItem[]`) to the user, allowing them to select an option that triggers a specific action within the application.

It serves as a presentation layer component within the application's UI structure. It manages its own positioning relative to the viewport and handles user interactions—such as item selection, clicking outside the menu, or pressing the Escape key—to ensure the menu closes correctly. It relies on the `HomeMenuItem` interface to define the structure of the available options.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `HomeMenuItem` | Interface | Defines the structure for an individual menu item, including ID, label, icon, and optional properties like danger status or shortcuts. |
| `HomeMenu` | Class | The main component responsible for rendering and managing the menu state. |
| `items()` | Input | Required input providing the array of `HomeMenuItem` objects to be displayed in the menu. |
| `x()` | Input | Optional input defining the horizontal screen position (x-coordinate) for the menu. |
| `y()` | Input | Optional input defining the vertical screen position (y-coordinate) for the menu. |
| `picked()` | Output | Emits the ID of the `HomeMenuItem` that the user selected. |
| `closed()` | Output | Emits when the menu is dismissed, either by selection, outside click, or key press. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component calculates its display position (`left()` and `top()`) ensuring it stays within the viewport boundaries. It iterates over the provided `items` input to render buttons. The `pick` method stops propagation and emits the selected item's ID and signals closure. Event listeners handle dismissal when the user clicks outside the menu or presses Escape.
- **Side Effects:** Interacts with the DOM via `@HostListener` to capture `document:mousedown`, `document:keydown.escape`, `window:blur`, and `window:resize` events, triggering state changes (menu closure).
- **Error Handling:** The component relies on Angular's change detection and input validation. No explicit try/catch blocks are present for runtime errors; dismissal logic handles external events gracefully.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [app/components/home/project-dialogs/home-menu.md](/app/components/home/project-dialogs/home-menu.md)
