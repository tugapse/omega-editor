# AddBehaviourMenuComponent (`src/editor/scene/add-entity-menu/add-scene-entity-menu.ts`)

This component provides a searchable menu interface for users to select a specific behaviour from a provided list of available behaviours.

## Look here to
- How to pass the list of behaviours to the menu component?
- Where is the logic to filter behaviours based on user input?
- How do I subscribe to the event when a user selects a behaviour?
- What is the base component this menu extends?

## Not here
- The definition of `ClassMetadata` is in `omega-game-engine`.
- The implementation of the search functionality is inherited from `SearchableMenuComponent` ([editor/shell/searchable-menu/searchable-menu.md](/editor/shell/searchable-menu/searchable-menu.md)).

## How it works
### Rendering the Menu
1. The component receives the list of available behaviours via the `@Input() behaviours`.
2. The component uses the `filteredBehaviours` getter to determine which behaviours to display, which filters the input list based on `this.searchQuery` against the behaviour's name, description, or type.
3. The component renders using its template, which relies on the inherited functionality from `SearchableMenuComponent`.
4. When a selection is made, the component emits the selected `ClassMetadata` object via the `@Output() behaviourSelected` event.

## Changing it
### Modifying the filtering criteria
1. Update the `filteredBehaviours` getter in `AddBehaviourMenuComponent`.
2. Adjust the conditions within the `.filter()` method to include new fields from `ClassMetadata` for searching.
3. Ensure the `searchQuery` property is correctly managed by the parent component.

## Contracts & pitfalls
- The component assumes `ClassMetadata` objects passed in the `behaviours` input have accessible `name`, `description`, and `type` properties.
- The `description` property might be null/undefined, which is handled by the nullish coalescing check (`b.description! || ''`).
- The component relies on `SearchableMenuComponent` for core menu rendering and search input handling.

## Configuration
No configuration.
