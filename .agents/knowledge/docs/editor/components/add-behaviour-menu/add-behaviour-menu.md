## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AddBehaviourMenuComponent | [editor/components/add-behaviour-menu/add-behaviour-menu.ts](/editor/components/add-behaviour-menu/add-behaviour-menu.ts) |

This component is responsible for presenting a searchable, interactive menu that allows a user to select a specific behavior from a provided list. It manages the display state, handles user input via a search field, and emits events when a selection is made or when the menu needs to be dismissed.

It functions as a presentation layer component within the application's editor interface. It consumes a list of available behaviors via the `behaviours` input and communicates selection or closure events to its parent container, which likely manages the overall editor state, such as [omega-game-engine](/omega-game-engine.md) context.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `AddBehaviourMenuComponent` | Class | Manages the display and interaction logic for the behavior selection menu. |
| `behaviours` | Input | An array of `ClassMetadata` objects representing all available behaviors to be displayed. |
| `isOpen` | Input | Boolean flag determining if the menu should be visible. |
| `menuX` | Input | X-coordinate position for rendering the menu. |
| `menuY` | Input | Y-coordinate position for rendering the menu. |
| `searchPlaceholder` | Input | Text displayed in the search input field when no query is active. |
| `emptyText` | Input | Text displayed when the filtered list of behaviors is empty. |
| `behaviourSelected` | Output | Emitted when a user successfully selects a behavior, passing the selected `ClassMetadata`. |
| `closeMenu` | Output | Emitted when the user dismisses the menu, either by clicking outside or explicitly closing it. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component filters the input `behaviours` array based on the current `searchQuery`. The `filteredBehaviours` getter performs a case-insensitive search across the behavior's name, description, and type. The `onDocumentClick` host listener implements a click-outside detection mechanism to automatically close the menu if the click target is outside the component's native element.
- **Side Effects:** The component emits events (`behaviourSelected`, `closeMenu`) which trigger side effects in the parent component. The `onDocumentClick` listener interacts with the global `document` object.
- **Error Handling:** The filtering logic defensively checks for the existence of `b.description` before attempting to access its lowercase version, preventing potential runtime errors if the description is null or undefined.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core` (Angular framework dependencies).
- **Internal:** [omega-game-engine](/omega-game-engine.md)
