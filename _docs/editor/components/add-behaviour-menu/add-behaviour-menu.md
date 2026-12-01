## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **AddBehaviourMenuComponent** | [editor/components/add-behaviour-menu/add-behaviour-menu.ts](/editor/components/add-behaviour-menu/add-behaviour-menu.ts) |

This component is responsible for rendering and managing a searchable, interactive menu that lists available game behaviours. Its primary function is to allow a user to filter a list of behaviours based on search criteria and select one to apply within the editor context. It handles the display state, input filtering, and event emission upon selection or dismissal.

Architecturally, this component serves as a presentation layer UI component. It consumes a list of `ClassMetadata` via the `behaviours` input and communicates user actions—such as selection or closing—upwards to its parent container via the `behaviourSelected` and `closeMenu` outputs.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `behaviours` | Input (`ClassMetadata[]`) | The array of available behaviours to be displayed in the menu. |
| `isOpen` | Input (`boolean`) | Controls the visibility state of the menu. |
| `menuX` | Input (`number`) | The X coordinate for positioning the menu. |
| `menuY` | Input (`number`) | The Y coordinate for positioning the menu. |
| `searchPlaceholder` | Input (`string`) | The placeholder text displayed in the search input field. |
| `emptyText` | Input (`string`) | The text displayed when no behaviours match the current search query. |
| `behaviourSelected` | Output (`EventEmitter<ClassMetadata>`) | Emitted when a user successfully selects a behaviour from the list. |
| `closeMenu` | Output (`EventEmitter<void>`) | Emitted when the user closes the menu, either by clicking outside or selecting an item. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component maintains an internal `searchQuery` state. The `filteredBehaviours` getter dynamically filters the input `behaviours` array based on the current `searchQuery`, checking the name, description, and type properties of each `ClassMetadata` object. The `onDocumentClick` listener implements a click-outside detection mechanism to dismiss the menu if the click target is outside the component's native element.
- **Side Effects:** The component emits events (`behaviourSelected`, `closeMenu`) which cause state changes in the parent component, effectively mutating external state managed by the parent. The `onDocumentClick` listener interacts with the global `document` object.
- **Error Handling:** No explicit exception handling is present; filtering operations rely on optional chaining (`b.description!`) to manage potentially null description fields gracefully during the search.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** `omega-game-engine` (as `ClassMetadata`)