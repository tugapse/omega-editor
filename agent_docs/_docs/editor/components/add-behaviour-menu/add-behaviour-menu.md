## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AddBehaviourMenuComponent | [src/editor/components/add-behaviour-menu/add-behaviour-menu.ts](/src/editor/components/add-behaviour-menu/add-behaviour-menu.ts) |

This component is responsible for presenting a searchable, interactive menu that allows a user to select a specific behavior class metadata from a provided list. It manages the display state, handles user input for searching, and emits events when a selection is made or the menu is dismissed.

It functions as a specialized UI component within the editor framework, acting as a presenter layer for the `ClassMetadata` data. It relies on inputs to receive the list of available behaviors and state to manage the search query, communicating selections back to the parent context via `@Output()` events.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `behaviours` | Input | An array of `ClassMetadata` objects representing all available behaviors to be displayed in the menu. |
| `isOpen` | Input | A boolean flag controlling the visibility state of the menu. |
| `menuX` | Input | The X coordinate position for rendering the menu. |
| `menuY` | Input | The Y coordinate position for rendering the menu. |
| `searchPlaceholder` | Input | The default placeholder text displayed in the search input field. |
| `emptyText` | Input | The text displayed when the filtered list of behaviors is empty. |
| `behaviourSelected` | Output | Emitted when a user successfully selects a `ClassMetadata` object from the menu. |
| `closeMenu` | Output | Emitted when the user dismisses the menu, either by clicking outside or selecting an item. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component filters the input `behaviours` array based on the `searchQuery`. The filtering logic checks if the query matches the behavior's name, description (if present), or type, performing case-insensitive comparisons. It also implements a global click listener (`@HostListener('document:click')`) to detect clicks outside the component's bounds, triggering a menu closure.
- **Side Effects:** The component emits events (`behaviourSelected`, `closeMenu`) which trigger state changes in parent components, effectively communicating user actions outside the component boundary.
- **Error Handling:** No explicit exception handling is implemented; filtering relies on optional chaining (`b.description!`) which assumes the structure of `ClassMetadata` is sound.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** `omega-game-engine` (via `ClassMetadata`)