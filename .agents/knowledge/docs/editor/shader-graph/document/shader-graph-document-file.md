# ShaderGraphDocumentFile (`src/editor/shader-graph/document/shader-graph-document-file.ts`)

This file handles the serialization and deserialization of `.shadergraph` documents, managing the conversion between the file format and the internal `ShaderGraph` model.

## Look here to
- How do I read a `.shadergraph` file into a `ShaderGraph` object?
- Where is the logic to validate links and ports when reading a raw document?
- How is the `ShaderGraph` object converted back into the `.shadergraph` file string?
- What is the expected structure of the raw JSON data when calling `ShaderGraphDocumentFile.from()`?
- How are node groups parsed from the raw document data?

## Not here
- The definition of `ShaderGraph` or `GraphNode`: defined in `../model/graph-types`.
- The structure of the file format identifier: defined in `editor/assets/explorer/asset-kinds.ts` ([editor/assets/explorer/asset-kinds.md]).
- The core document writing mechanism: handled by `EditorDocuments.write` in `editor/assets/documents/editor-document.ts` ([editor/assets/documents/editor-document.md]).

## How it works
### Reading a ShaderGraph from text
1. Call `ShaderGraphDocumentFile.read(text)` which uses `EditorDocuments.read` with the `FORMAT` to get raw data.
2. The raw data is passed to `ShaderGraphDocumentFile.from(raw)`.
3. Nodes are iterated over: if `id`, `type`, and `type` are valid, they are added to `nodes`, and their `type` is resolved using `currentNodeType`.
4. Links are iterated over: for each link, it checks if both `from` and `to` nodes exist in the parsed nodes.
5. Link validation occurs: it checks if the `from` node has an output port matching `l.from.port` and the `to` node has an input port matching `l.to.port` using `ShaderGraphDocumentFile.hasPort`.
6. Links are only added if the target input port (`to.id:l.to.port`) has not already been taken (`taken` set check).
7. Node groups are parsed using `ShaderGraphDocumentFile.groups(raw?.groups, byId)`.
8. The final `ShaderGraph` is constructed, including nodes, links, and groups if groups were found.

### Writing a ShaderGraph to text
1. Call `ShaderGraphDocumentFile.write(graph)` passing the `ShaderGraph` object.
2. This delegates the serialization to `EditorDocuments.write(FORMAT, graph)`.

## Changing it
### Modifying link validation rules
1. Modify the logic inside the loop in `ShaderGraphDocumentFile.from` where links are processed.
2. If you need to change how port existence is checked, modify `ShaderGraphDocumentFile.hasPort`.
3. Ensure that any changes to port checking are consistent with how `NodeRegistry` is used.

### Changing how node values are parsed
1. Modify the `ShaderGraphDocumentFile.values` method to handle new data types or structures within the `raw` object.
2. Ensure the check `value.length <= MAX_NUMBERS` is updated if gradient constraints change.

## Contracts & pitfalls
- Links pointing to nodes or ports that do not exist in the document are dropped during parsing (`ShaderGraphDocumentFile.from`).
- Only the first group containing a specific node ID is kept when parsing groups (`ShaderGraphDocumentFile.groups`).
- The `hasPort` method relies on `NodeRegistry.get(node.type)` returning a definition that contains the specified port ID.
- The `values` method strictly limits array values to a maximum length defined by `MAX_NUMBERS`.

## Configuration
No configuration.
