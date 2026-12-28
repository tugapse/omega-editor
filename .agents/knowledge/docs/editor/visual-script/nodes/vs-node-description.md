# vs-node-description.ts (`editor/visual-script/nodes/vs-node-description.ts`)

This file provides utility functions to generate human-readable labels and descriptions for Visual Script nodes using internationalization keys.

## Look here to
- How to transform a node's internal label key (e.g., `node.event_start`) into an info-context key (e.g., `info.event_start`).
- How to retrieve the display label for a node, preferring a direct label if available over the translated key.
- Where to get the localized description string for a specific node definition.

## Not here
- The definition structure of a Visual Script Node (`VsNodeDef` is imported from [editor/visual-script/nodes/vs-node-definition.ts](/editor/visual-script/nodes/vs-node-definition.md)).
- The translation mechanism itself, which is handled by `tr` imported from [../visual-script.i18n](/editor/visual-script/visual-script.i18n.md).

## How it works
### Generating the description key
1. `vsDescriptionKey` takes a `VsNodeDef` containing `labelKey`.
2. It replaces the prefix `node.` in `def.labelKey` with `info.` to create the appropriate translation key.
3. `vsNodeDescription` uses this generated key and calls `tr()` to return the final localized description string.

### Getting the node label
1. `vsNodeLabel` takes a `VsNodeDef` containing `labelKey` and optionally `label`.
2. It checks if `def.label` is present; if so, it returns `def.label`.
3. Otherwise, it calls `tr(def.labelKey)` to return the translated label.

## Changing it
### Modifying the key transformation logic
1. Change the string replacement logic inside `vsDescriptionKey` if the prefix convention for node keys needs to change.
2. Ensure that any consuming code that relies on the `info.` prefix being generated is updated accordingly.

## Contracts & pitfalls
- The `vsDescriptionKey` function strictly assumes that the `labelKey` starts with `node.` for the replacement logic to function correctly.
- The functions rely entirely on the `tr` function from `../visual-script.i18n` to provide the actual localized strings; if `tr` fails or returns an unexpected value, the output will be incorrect.

## Configuration
No configuration.
