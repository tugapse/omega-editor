# Node Description Utilities (`editor/shader-graph/nodes/node-description.ts`)

This file provides utility functions to generate localized display names and descriptions for shader graph nodes and their ports, using catalog keys or user-provided strings.

## Look here to
- How to generate the correct catalog key for a node's description when translating from `node.` to `info.`.
- How to retrieve a node's display label, preferring a user-defined label over a catalog translation.
- How to get the localized description for a node, falling back to the catalog translation if no description is provided.
- How to get the localized name for a specific port.

## Not here
- The definition of `NodeDef` or `PortDef` structures ([./node-definition.md](/editor/shader-graph/nodes/node-definition.md)).
- The translation mechanism itself, which is handled by `tr` from `../shader-graph.i18n`.

## How it works
### Generating Description Key
1. Input a `NodeDef` containing `labelKey`.
2. Call `descriptionKey` to transform the key by replacing the prefix `node.` with `info.`.

### Getting Node Label
1. Input a `NodeDef` containing `labelKey` and optional `label`.
2. Call `nodeLabel`: if `def.label` exists, return it; otherwise, call `tr(def.labelKey)` to get the translated string.

### Getting Port Label
1. Input a `PortDef` containing `labelKey` and optional `label`.
2. Call `portLabel`: if `port.label` exists, return it; otherwise, call `tr(port.labelKey)` to get the translated string.

### Getting Node Description
1. Input a `NodeDef` containing `labelKey` and optional `description`.
2. Call `nodeDescription`: if `def.description` exists, return it; otherwise, call `tr(descriptionKey(def))` to get the translated string.

## Changing it
### Customizing Label Fallback Logic
1. Modify `nodeLabel` or `portLabel` if the preference order (user label > catalog translation) needs to change.
2. Ensure the `tr` function from `../shader-graph.i18n` is available and correctly configured for the new locale/key.

### Altering Description Key Transformation
1. Change the prefix replacement logic within `descriptionKey` if the catalog key structure changes (e.g., changing `node.` to something else).
2. Verify that any consuming code correctly uses the output of `descriptionKey` when calling `nodeDescription`.

## Contracts & pitfalls
- The function `descriptionKey` strictly assumes the input `labelKey` starts with `node.`.
- The functions rely on the existence and correct behavior of the `tr` function imported from `../shader-graph.i18n` for localization.
- If `def.label` or `port.label` is provided, it overrides any translation provided by the catalog key.

## Configuration
No configuration.
