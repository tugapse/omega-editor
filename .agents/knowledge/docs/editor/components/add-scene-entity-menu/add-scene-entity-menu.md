# AddBehaviourMenuComponent (`editor/components/add-scene-entity-menu/add-scene-entity-menu.ts`)

This component renders a searchable menu allowing users to select a `ClassMetadata` object representing a behaviour to add to a scene entity.

## Look here to
- How to filter the list of available behaviours based on user input?
- Where is the list of available behaviours passed into this component?
- How to emit the selected behaviour when the user makes a choice?

## Not here
- The definition of `ClassMetadata`: found in `omega-game-engine`.
- The implementation details of the searchable menu functionality: inherited from `SearchableMenuComponent`.

## How it works
### Rendering the Menu
1. The component receives an array of `ClassMetadata` objects via the `behaviours` `@Input()`.
2. The `filteredBehaviours` getter is called, which checks `this.searchQuery`.
3. If `this.searchQuery` is empty, the full `this.behaviours` array is returned.
4. If a query exists, the array is filtered to include behaviours whose `name`, `description`, or `type` contains the lowercase search query.
5. The component uses its template (`./add-scene-entity-menu.html`) to display the results, and upon selection, emits the chosen `ClassMetadata` via the `behaviourSelected` `@Output()`.

## Changing it
### Changing the filtering logic
1. Modify the logic within the `filteredBehaviours` getter in `AddBehaviourMenuComponent`.
2. Ensure the search query comparison logic correctly handles case sensitivity or inclusion criteria as needed.

## Contracts & pitfalls
- The `behaviours` input must be an array of `ClassMetadata` objects.
- The `description` property on `ClassMetadata` might be null or undefined, which is handled by the nullish coalescing operator (`|| ''`) in the filtering logic.
- The component relies on `SearchableMenuComponent` for core menu rendering and search functionality.

## Configuration
No configuration.
