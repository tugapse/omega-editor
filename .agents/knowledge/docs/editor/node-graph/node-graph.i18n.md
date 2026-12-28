# Node Graph Internationalization (`editor/node-graph/node-graph.i18n.ts`)

This file provides localized text strings specifically for the node graph canvas elements, such as groups, context menus, and the palette.

## Look here to
- Change the localized text for node graph groups or palette items.
- Update strings used in the node graph context menu.
- Access the internationalized text provider for the node graph module.

## Not here
- The core logic for rendering or managing the node graph itself.
- Definitions for other components like the editor canvas or palette structure.

## How it works
### Accessing Node Graph Translations
1. The `scoped` function from `../../i18n/i18n` is called with the scope `'editor.node_graph'`.
2. This returns the translation object `tr`, which is the exported symbol for use throughout the node graph module.

## Changing it
### Modifying Node Graph Strings
1. Update the string keys within the translation source files referenced by the `'editor.node_graph'` scope.
2. Ensure the corresponding translation files are correctly loaded by the i18n system ([i18n/i18n.md](/i18n/i18n.md)).

## Contracts & pitfalls
- The exported `tr` object relies entirely on the proper initialization and scope management within `../../i18n/i18n`.
- Changes to the scope name `'editor.node_graph'` must be mirrored across all consuming code.

## Configuration
No configuration.
