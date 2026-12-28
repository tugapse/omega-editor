# Help Topics Mapping (`src/editor/help/help-topics.ts`)

This file defines a static mapping (`HELP_TOPICS`) from editor element local names to specific help topic paths, and provides utility functions to retrieve the correct help path based on an element or a component type.

## Look here to
- Determine the correct help topic path for a specific editor element name (e.g., 'editor-canvas').
- Find the help topic associated with a given Angular component type.
- Understand the precedence logic for selecting a help topic when multiple elements are involved.
- Locate the mapping for a specific editor feature, like 'editor-mcp-tokens-section'.

## Not here
- The actual content of the help topics; these paths point to documentation pages.
- Logic for building the application or handling component lifecycle events.
- The definition of the `Element` or `Type` objects used in `helpPageAt` and `helpPageOf`.

## How it works
### Determining help path from an element
1. Call `helpPageAt(element: Element | null)` with a starting element.
2. Iterate up the DOM hierarchy using `at = at.parentElement` until `at` is null.
3. For each element encountered, check if its `localName` exists as a key in `HELP_TOPICS`.
4. If a match is found, return the corresponding help path immediately (the innermost element's topic wins).
5. If the loop completes without a match, return `undefined`.

### Determining help path from a component
1. Call `helpPageOf(component: Type<unknown>)` with a component type.
2. Use `reflectComponentType(component)` to get component metadata.
3. Extract the component's `selector` from the metadata.
4. Use the selector as a key to look up the path in `HELP_TOPICS`.
5. Return the found path or `undefined`.

## Changing it
### Adding a new element mapping
1. Add a new entry to the `HELP_TOPICS` record, using the element's `localName` as the key.
2. Assign the desired help topic path (e.g., 'new/feature-name') as the value.
3. Verify that the new element name is correctly reflected in the UI structure.

## Contracts & pitfalls
- The innermost element's topic takes precedence over parent elements when using `helpPageAt`.
- `scripts/help.mjs` will halt the build if an element name present in the DOM does not have a corresponding entry in `HELP_TOPICS`.
- `helpPageOf` relies on the component having a defined `selector` accessible via `reflectComponentType`.

## Configuration
No configuration.
