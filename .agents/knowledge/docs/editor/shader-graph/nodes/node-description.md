# Node Description Utilities (`editor/shader-graph/nodes/node-description.ts`)

This file provides utility functions to generate localized and user-friendly labels, descriptions, and keywords for shader graph nodes and their ports based on their definitions.

## Look here to
- How to generate the catalog key for a node's description from its `labelKey`.
- How to determine the display name for a node, preferring a user-provided label over the catalog translation.
- Where to get the localized description text for a node, falling back to a translated catalog key.
- How to generate searchable keywords for a node using its `labelKey`.

## Not here
- The definition structure of a node or port: found in [editor/shader-graph/nodes/node-definition.ts](/editor/shader-graph/nodes/node-definition.md).
- The translation function itself: provided by `../shader-graph.i18n`.

## How it works
### Generating description key
1. Input `def` (containing `labelKey` from `NodeDef`) is passed to `descriptionKey`.
2. The function replaces the prefix `node.` in `def.labelKey` with `info.`, returning the catalog key for the description.

### Determining node label
1. Input `def` (containing `labelKey` or `label` from `NodeDef`) is passed to `nodeLabel`.
2. If `def.label` is present, it is returned; otherwise, `tr(def.labelKey)` is called to translate the catalog key.

### Determining port label
1. Input `port` (containing `labelKey` or `label` from `PortDef`) is passed to `portLabel`.
2. If `port.label` is present, it is returned; otherwise, `tr(port.labelKey)` is called to translate the catalog key.

### Determining node description
1. Input `def` (containing `labelKey` or `description` from `NodeDef`) is passed to `nodeDescription`.
2. If `def.description` is present, it is returned; otherwise, `descriptionKey(def)` is called, and the result is translated via `tr()`.

### Generating node keywords
1. Input `def` (containing `labelKey` or `keywords` from `NodeDef`) is passed to `nodeKeywords`.
2. If `def.keywords` is present, the function replaces `node.` in `def.labelKey` with `keywords.` and translates the result; otherwise, an empty string is returned.

## Changing it
### Changing the description key format
1. Modify the logic within `descriptionKey` to alter the prefix replacement (e.g., changing `info.` to something else).
2. Ensure that any consuming code that relies on the `info.` prefix for localization lookup is updated accordingly.

### Changing the fallback for node description
1. Modify `nodeDescription` to use a different fallback mechanism if `def.description` is missing.
2. If changing the fallback, ensure that the new fallback logic is compatible with the output of `descriptionKey`.

## Contracts & pitfalls
- The `tr` function from `../shader-graph.i18n` must correctly handle the generated catalog keys (`info.`, `keywords.`).
- `nodeKeywords` returns an empty string if `def.keywords` is null/undefined, which is the expected behavior for "no keywords."
- The replacement logic in `descriptionKey` and `nodeKeywords` assumes the `labelKey` always starts with `node.`.

## Configuration
No configuration.
