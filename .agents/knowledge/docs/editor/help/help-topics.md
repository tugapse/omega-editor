# Help Topics Mapping (`src/editor/help/help-topics.ts`)

This file defines a static map (`HELP_TOPICS`) linking editor element names (like `editor-canvas`) to specific help documentation pages (like `scene/viewport`). It also provides utility functions to retrieve the correct help page based on a DOM element or an Angular component type.

## Look here to
- Determine which help page corresponds to a specific editor element name (e.g., `editor-main-menu`).
- Find the help page associated with an Angular component type instance.
- Implement logic that traverses the DOM hierarchy to find the relevant help topic for an element.
- Understand the precedence rule for selecting a help topic when multiple elements are present.

## Not here
- The actual content of the help pages (e.g., `start/first-scene`).
- The definition of the `Element` or `Type` objects used in `helpPageAt` and `helpPageOf`.
- The logic for building the application or running the editor (see [main.md](/main.md)).

## How it works
### Determining page from DOM element
1. Call `helpPageAt(element: Element | null)` with a starting DOM element.
2. The function iterates up the DOM tree using `at = at.parentElement` until `at` is null or a match is found.
3. For each element encountered, it checks `HELP_TOPICS[at.localName]`.
4. If a page is found, it is returned immediately; otherwise, the loop continues up the tree.
5. If the top of the DOM is reached without a match, `undefined` is returned.

### Determining page from Component Type
1. Call `helpPageOf(component: Type<unknown>)` with an Angular component type.
2. It uses `reflectComponentType(component)` to get component metadata.
3. It extracts the component's selector from the metadata.
4. It looks up the selector in `HELP_TOPICS` and returns the corresponding page string, or `undefined` if the selector is not found.

## Changing it
### Adding a new element mapping
1. Identify the element's local name (e.g., `my-new-panel`).
2. Add a new key-value pair to the `HELP_TOPICS` object, mapping the local name to the desired help page path (e.g., `'my-new-panel': 'new/my-panel-guide'`).
3. Ensure the target help page path exists in the documentation structure.

### Changing the DOM traversal logic
1. Modify the loop condition or the way `at.parentElement` is accessed within `helpPageAt`.
2. Verify that the precedence rule (innermost element wins) remains consistent with the new traversal logic.

## Contracts & pitfalls
- The precedence rule is: "The innermost one wins: a material's settings, before the inspector around them." This is enforced by the iteration order in `helpPageAt`.
- `scripts/help.mjs` relies on this map existing and being complete; if an element is present but not mapped, the build will stop.
- `helpPageOf` relies on `reflectComponentType` successfully returning a selector for the provided `Type`.

## Configuration
No configuration.
