## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AddBehaviourMenuComponent | [src/editor/components/add-scene-entity-menu/add-scene-entity-menu.ts](/src/editor/components/add-scene-entity-menu/add-scene-entity-menu.ts) |

This component is responsible for presenting a searchable, selectable menu of available behaviors to the user within the editor environment. Its primary function is to filter and display `ClassMetadata` objects based on user input, allowing the user to select a specific behavior to be added to a scene entity.

Architecturally, this component acts as a specialized UI component that extends [SearchableMenuComponent](/src/editor/components/searchable-menu/searchable-menu.md). It consumes an array of available behaviors via the `@Input() behaviours` and emits the selected behavior using the `@Output() behaviourSelected` event, integrating the selection process into the broader editor workflow.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `behaviours` | Input | An array of `ClassMetadata` objects representing all available behaviors to be displayed in the menu. |
| `behaviourSelected` | Output | An event emitter that fires when a user selects a `ClassMetadata` object from the menu. |
| `filteredBehaviours` | Getter | Returns a subset of `behaviours` filtered based on the component's internal `searchQuery`, matching the query against the name, description, or type of the metadata. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component implements a filtering mechanism (`filteredBehaviours`) that dynamically narrows down the list of `behaviours`. Filtering is case-insensitive and checks if the `searchQuery` is contained within the behavior's name, description (if present), or type.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [omega-game-engine](/src/omega-game-engine/class-metadata.md), [SearchableMenuComponent](/src/editor/components/searchable-menu/searchable-menu.md)