# Help Topics Registry (`src/editor/help/help-topics.ts`)

This file maps editor UI components to their corresponding documentation pages, providing a lookup mechanism for context-sensitive help requests throughout the application.

## Look here to
- associate a newly created UI component with a documentation page
- debug why F1 (or help triggers) fails to open a relevant manual section for a specific panel
- change which help page appears when a specific part of the UI is active
- understand the inheritance logic for context-sensitive help lookups

## Not here
- Content of the help articles: stored in the documentation system (external to this repository).
- Build-time validation: `scripts/help.mjs` enforces that all referenced help pages and elements exist.

## How it works
### Resolving context-sensitive help
1. The system calls `helpPageAt` with the current DOM `Element` (e.g., when a user clicks 'Help' on an active UI element).
2. The function traverses the DOM tree upwards using `parentElement`.
3. For each parent, it checks `HELP_TOPICS` using the element's `localName` (the HTML tag name).
4. The first match found (innermost component) is returned, allowing specific sub-components to override general container help.

### Resolving component-based help
1. The system calls `helpPageOf` passing the `Type<unknown>` of an Angular component.
2. It uses `reflectComponentType` to retrieve the component's selector metadata.
3. The resulting selector is used as a key in `HELP_TOPICS` to fetch the registered help path.

## Changing it
### Adding a new UI help mapping
1. Determine the HTML `localName` (for generic UI) or Angular selector (for components) of the new interface element.
2. Add a new key-value pair to the `HELP_TOPICS` object.
3. Ensure the documentation team has created the target page referenced in the value.
4. Run the build or relevant test script (invoking `scripts/help.mjs`) to verify that the path is valid and not broken.

## Contracts & pitfalls
- **Lookup order**: The `helpPageAt` function implements a bottom-up search; child elements will always override their parents in the hierarchy.
- **Key naming**: The `localName` and `selector` must match the actual rendered DOM tag or component metadata exactly, or the lookup will return `undefined`.
- **Build integration**: The `scripts/help.mjs` tool is a hard dependency for CI; failing to provide valid target paths will result in build-time errors.

## No configuration.
