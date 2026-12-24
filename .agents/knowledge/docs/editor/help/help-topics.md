# help-topics.ts (`src/editor/help/help-topics.ts`)

This file maps specific UI element names (selectors) to corresponding help documentation pages, providing utility functions to retrieve the correct help topic based on an element or a component type.

## Look here to
- determine which help page corresponds to a specific editor element selector (e.g., 'editor-canvas').
- find the help topic for a component instance given its Angular `Type`.
- understand the precedence logic for selecting a help topic when multiple elements are nested.

## Not here
- The actual content of the help pages (e.g., 'start/first-scene').
- How the build process stops if a topic is missing (handled by `scripts/help.mjs`).
- The definition of the `Element` or `Type` objects used in the helper functions.

## How it works
### Determining topic from element hierarchy
1. Call `helpPageAt(element)` with a starting `Element`.
2. Iterate up the DOM tree using `at = at.parentElement`.
3. For each ancestor, check if its `localName` exists as a key in `HELP_TOPICS`.
4. The first match found (innermost element wins) is returned; otherwise, `undefined` is returned.

### Determining topic from component type
1. Call `helpPageOf(component)` with an Angular `Type`.
2. Use `reflectComponentType(component)` to get the component's metadata.
3. Retrieve the component's selector from the metadata.
4. Look up the selector in `HELP_TOPICS` and return the associated page, or `undefined` if not found.

## Changing it
### Mapping a new element selector to a help page
1. Add a new key-value pair to the `HELP_TOPICS` object.
2. Use the element's `localName` as the key.
3. Use the target help page path (e.g., 'new/feature-page') as the value.

### Adding support for a new component type
1. Identify the selector string for the new component type.
2. Add an entry to `HELP_TOPICS` using the selector as the key and the desired help page path as the value.

## Contracts & pitfalls
- The innermost element's topic takes precedence over its parents' topics.
- `helpPageAt` relies on traversing the DOM hierarchy via `parentElement`.
- `helpPageOf` relies on `reflectComponentType` correctly exposing the component's selector.
- `scripts/help.mjs` will halt the build if a selector present in the UI does not have a corresponding entry in `HELP_TOPICS`.

## Configuration
No configuration.
