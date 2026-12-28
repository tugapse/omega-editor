# ShaderGraphDocumentFile (`src/editor/shader-graph/document/shader-graph-document-file.ts`)

This file handles the serialization and deserialization of `.shadergraph` documents, managing the translation between the file format and the internal `ShaderGraph` model.

## Look here to
- How to read a `.shadergraph` file string into a `ShaderGraph` object.
- How to write an existing `ShaderGraph` object into its `.shadergraph` string representation.
- How to parse raw, untrusted JSON data into a `ShaderGraph`, ensuring data integrity.
- Where to find the logic for determining if a node has a specific port for link validation.

## Not here
- The definition of `ShaderGraph` or `GraphNode` structures (see `../model/graph-types`).
- The logic for cleaning titles used in graph groups (see `../model/graph-groups`).
- The definition of asset kinds used to identify the document type (see [editor/assets/explorer/asset-kinds.md](/editor/assets/explorer/asset-kinds.md)).
- The core document writing mechanism (see [editor/assets/documents/editor-document.md](/editor/assets/documents/editor-document.md)).

## How it works
### Reading a ShaderGraph from text
1. Call `ShaderGraphDocumentFile.read(text)` which uses `EditorDocuments.read` with the `FORMAT` to get raw data.
2. The raw data is passed to `ShaderGraphDocumentFile.from()` to construct the `ShaderGraph`.

### Parsing raw data into ShaderGraph
1. Initialize `nodes` array and `ids` set.
2. Iterate over `raw?.nodes`: if the node ID is valid and unique, create a `GraphNode`, applying `currentNodeType` to the type and using `ShaderGraphDocumentFile.values` to process its values.
3. Create a `byId` map from the processed nodes.
4. Initialize `links` array, `taken` set, and `linkIds` set.
5. Iterate over `raw?.links`: check if both `from` and `to` nodes exist in `byId`.
6. Validate the link: ensure the source node has an output port matching `l.from.port` and the target node has an input port matching `l.to.port` using `ShaderGraphDocumentFile.hasPort`.
7. Check if the specific input (`to.id:l.to.port`) has already been taken by another link (`taken` set).
8. If valid and untaken, add the link to the `links` array and mark the input as taken.
9. Process groups by calling `ShaderGraphDocumentFile.groups(raw?.groups, byId)`.
10. Return the `ShaderGraph` containing nodes, links, and groups if groups exist, otherwise nodes and links.

### Grouping nodes
1. Iterate over `raw` (expected to be an array of groups).
2. For each group, filter its nodes to include only those present in `byId` and not already processed (`grouped` set).
3. If nodes are found, create a `GraphGroup`, using `cleanTitle` on the title, and add it to the results.

## Changing it
### Modifying link validation rules
1. Update `ShaderGraphDocumentFile.hasPort` to change the port checking logic.
2. This may require updating the structure of `GraphNode` if the port definition changes, potentially affecting how `NodeRegistry.get(node.type)` is used.

### Changing how node values are parsed
1. Modify the logic inside `ShaderGraphDocumentFile.values(raw)` to handle new data types or validation rules for node values.
2. Ensure that the `MAX_NUMBERS` constant correctly reflects the new constraints if gradient values are involved.

## Contracts & pitfalls
- Links are dropped if the target input port has already been connected to another link (`taken` set logic).
- Links are dropped if either the source or target node ID is missing during parsing.
- Nodes are only added once, even if they appear in multiple groups, due to the `grouped` set logic in `groups`.
- The `hasPort` function relies on `NodeRegistry.get(node.type)` existing and having the correct structure for 'inputs'/'outputs'.
- The `values` parsing limits array lengths to `MAX_NUMBERS` and requires all elements to be finite numbers.

## Configuration
No configuration.
