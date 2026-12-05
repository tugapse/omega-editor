## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AddBehaviourMenuComponent | [editor/components/add-scene-entity-menu/add-scene-entity-menu.ts](/editor/components/add-scene-entity-menu/add-scene-entity-menu.ts) |

This component is responsible for presenting a searchable, selectable list of available behaviors to the user within the editor interface. It wraps the core functionality of a `SearchableMenuComponent` to specifically handle metadata related to game engine behaviors. Its primary duty is to filter and display `ClassMetadata` objects based on user input.

It functions as a specialized UI component within the editor's entity management workflow. It consumes a list of available behaviors via the `behaviours` input and emits an event when a specific behavior is selected, allowing parent components to instantiate or apply that behavior to a scene entity, potentially interacting with components like [SearchableMenuComponent](/editor/components/searchable-menu/searchable-menu.md) for its core UI logic.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `behaviours` | Input | An array of `ClassMetadata` objects representing the available behaviors to be displayed in the menu. |
| `behaviourSelected` | Output | An event emitter that fires when a user selects a `ClassMetadata` object from the menu. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component implements a getter, `filteredBehaviours`, which dynamically filters the input `behaviours` array. Filtering occurs if the `searchQuery` is present, checking if the lowercased name, description, or type of any behavior matches the lowercased search query.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [SearchableMenuComponent](/editor/components/searchable-menu/searchable-menu.md)
