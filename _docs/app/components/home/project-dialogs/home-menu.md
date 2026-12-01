## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **HomeMenu** | [app/components/home/project-dialogs/home-menu.ts](/app/components/home/project-dialogs/home-menu.ts) |

This component renders a context menu, typically displayed upon a right-click or via a dedicated menu button. Its primary responsibility is to display a list of actionable items (`HomeMenuItem[]`) and handle the user interaction flow associated with selecting one of these items. It manages the positioning of the menu relative to the viewport and ensures it closes correctly when the user interacts outside of it or presses the Escape key.

Architecturally, `HomeMenu` functions as a presentation layer UI component. It consumes its data via the `items` input and emits events (`picked`, `closed`) to notify parent components of user selections or dismissal events. It relies on Angular's change detection strategy to efficiently manage its rendering based on input changes.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `HomeMenuItem` | Interface | Defines the structure for a single menu item, including ID, label, icon, and optional properties like `danger`, `separated`, and `shortcut`. |
| `items()` | Input | Required input providing the array of `HomeMenuItem` objects to be displayed in the menu. |
| `x()` | Input | Optional input specifying the X coordinate for positioning the menu. Defaults to 0. |
| `y()` | Input | Optional input specifying the Y coordinate for positioning the menu. Defaults to 0. |
| `picked()` | Output | Emitted when a user selects a menu item, carrying the ID of the selected item. |
| `closed()` | Output | Emitted when the menu is dismissed, either by selection, outside click, or pressing Escape. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component calculates the visible screen positions (`left()` and `top()`) for the menu, clamping the coordinates to prevent overflow outside the viewport boundaries. It iterates over the provided `items` input to render buttons, respecting the `separated` flag for visual dividers. The `pick` method handles event propagation stopping and emits the selection event.
- **Side Effects:** The component interacts with global browser state via `@HostListener` decorators, specifically listening for `document:mousedown`, `document:keydown.escape`, `window:blur`, and `window:resize` events to manage its visibility state.
- **Error Handling:** The component implements basic boundary checks in `left()` and `top()` methods using `Math.max` and `Math.min` to ensure the menu remains within the visible screen area, preventing layout errors.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None