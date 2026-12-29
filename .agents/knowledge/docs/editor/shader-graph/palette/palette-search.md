# Palette Search (`src/editor/shader-graph/palette/palette-search.ts`)

This file provides utility functions for matching user search queries against node definitions based on their labels, descriptions, and keywords.

## Look here to
- How to normalize text for case-insensitive, accent-insensitive searching?
- What is the scoring mechanism (`matchOf`) used to rank nodes against a query?
- How to retrieve a sorted list of nodes that match a given search query?
- Where is the logic to check if a word matches the node's label, type, keywords, or description?

## Not here
- The definition of a node (`NodeDef`): defined in [../nodes/node-definition.md](/src/editor/shader-graph/palette/nodes/node-definition.md).
- The extraction of node metadata (label, keywords, description): handled by `nodeLabel`, `nodeKeywords`, and `nodeDescription` from [../nodes/node-description.md](/src/editor/shader-graph/palette/nodes/node-description.md).

## How it works
### Searching text for normalization
1. Input `text` is passed to `searchable(text)`, which normalizes it to NFD, removes diacritics, and converts it to lowercase.

### Matching a node to a query
1. `matchOf(def, query)` calculates a score for a `NodeDef` against a `query`.
2. The query is split into words using `searchable(query).split(/\s+/)`.
3. For each word, the code iterates through four matching criteria (`places`): label starts with, label includes, type/keywords includes, or description includes.
4. If any word fails to match any of the four criteria, `matchOf` returns `null`.
5. The score (`worst`) is determined by the maximum index (`place`) found across all words in the query, where a lower index is better.

### Searching and sorting nodes
1. `searchNodes(defs, query)` maps the input array of `defs` to include a calculated `match` score using `matchOf`.
2. It filters out any entries where `match` is `null`.
3. The resulting array is sorted ascendingly based on the `match` score.
4. Finally, the array is mapped back to return only the `NodeDef` objects.

## Changing it
### Modifying search criteria for `matchOf`
1. Update the `places` array inside `matchOf` to include new matching logic (e.g., checking against a new property on `NodeDef`).
2. Ensure the new logic correctly handles the input word `w` and returns a valid index or `null` if it fails.

### Changing how `searchable` handles text
1. Modify the regex or normalization steps within `searchable(text)` to alter how accents or case are processed during search.

## Contracts & pitfalls
- `matchOf` returns `null` if *any* word in the query fails to match *any* of the four defined places for that node.
- The scoring mechanism relies on the index of the matching place (`0` being the best match), meaning a word matching the label start (`place=0`) is preferred over a word matching the description (`place=3`).
- Ties in `searchNodes` are resolved by the original order of the input `defs` array.

## Configuration
No configuration.
