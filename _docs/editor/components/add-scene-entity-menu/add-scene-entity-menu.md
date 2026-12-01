## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AddBehaviourMenuComponent | [editor/components/add-scene-entity-menu/add-scene-entity-menu.ts](/editor/components/add-scene-entity-menu/add-scene-entity-menu.ts) |

This component is responsible for presenting a searchable, selectable menu of available behaviors that can be added to a scene entity. Its primary function is to filter and display `ClassMetadata` objects based on user input, allowing the user to select a specific behavior to apply.

Architecturally, this component acts as a specialized UI component built upon the functionality of [SearchableMenuComponent](/editor/components/searchable-menu/searchable-menu.md). It integrates with the core engine data model by accepting an array of `ClassMetadata` objects via an `@Input()` and emits the selected metadata via an `@Output()` event, fitting into the editor's entity configuration workflow.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `behaviours` | Input | An array of `ClassMetadata` objects representing the available behaviors. |
| `behaviourSelected` | Output | Emits a single `ClassMetadata` object when a behavior is selected from the menu. |
| `filteredBehaviours` | Getter | Returns a filtered subset of `behaviours` based on the current `searchQuery`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component implements filtering logic on the `behaviours` array. The `filteredBehaviours` getter checks if a `searchQuery` exists; if so, it filters the input array to include only behaviors whose name, description, or type contains the lowercase search query.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [omega-game-engine](/omega-game-engine.md), [SearchableMenuComponent](/editor/components/searchable-menu/searchable-menu.md)