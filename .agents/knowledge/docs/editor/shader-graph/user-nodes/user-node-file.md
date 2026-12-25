# UserNodeFile (`src/editor/shader-graph/user-nodes/user-node-file.ts`)

This file handles the serialization and deserialization of `.shadernode` documents, which represent user-defined shader nodes, converting between the file format and the internal `UserNode` structure.

## Look here to
- How to read a `.shadernode` file's content into a `UserNode` object.
- How to write a `UserNode` object out to a `.shadernode` file string.
- How to generate a default subgraph structure for a new node file.
- How to generate a starter node configuration for testing or examples.
- Understand the constraints on name, description, and GLSL body length when parsing raw data.

## Not here
- The definition of the `UserNode` structure itself (see `./user-node.ts`).
- The specific logic for reading/writing general editor documents (see [editor/assets/documents/editor-document.md](/editor/assets/documents/editor-document.md)).
- The definition of asset kinds used to identify the format (see [editor/assets/explorer/asset-kinds.ts](/editor/assets/explorer/asset-kinds.ts)).
- The implementation details of subgraph port extraction (see [../compiler/subgraph-compiler](/src/editor/shader-graph/user-nodes/user-node-file.ts#subgraphPorts)).

## How it works
### Reading a node from text
1. `UserNodeFile.read(text: string)` is called with the raw file text.
2. It uses `EditorDocuments.read` (from [editor/assets/documents/editor-document.md](/editor/assets/documents/editor-document.md)) to parse the text using the `FORMAT` (`AssetKinds.ofType('shadernode')`).
3. The resulting data is passed to `UserNodeFile.from()` to construct the `UserNode`.

### Constructing a node from raw data
1. `UserNodeFile.from(raw: any)` takes raw data.
2. It constructs a `UserNode`, using `UserNodeFile.text()` to truncate `name` and `description` to `TEXT_MAX` (400) and `glsl` to `GLSL_MAX` (20000).
3. It calls `UserNodeFile.ports()` to process `inputs` and `outputs`.
4. If `raw.graph` exists and is an object, it is processed by `ShaderGraphDocumentFile.from()`.

### Creating a subgraph node
1. `UserNodeFile.subgraph(name: string, description: string, graph: ShaderGraph)` is called.
2. It calls `subgraphPorts(graph)` to get port information from the provided `ShaderGraph`.
3. It maps the input ports, converting dynamic types to 'float' if necessary, to create `UserPort[]` for the node's inputs.

### Generating a starter subgraph
1. `UserNodeFile.starterSubgraph(name: string)` creates a fixed `ShaderGraph` structure containing an input node (`SUBGRAPH_INPUT`), a multiplication node (`math.multiply`), and an output node (`SUBGRAPH_OUTPUT`).
2. It calls `UserNodeFile.subgraph()` to wrap this graph into a `UserNode`.

### Generating a starter node
1. `UserNodeFile.starter(name: string)` returns a hardcoded `UserNode` structure containing predefined inputs (`uv`, `scale`) and a sample GLSL body.

## Changing it
### Modifying the maximum length for node names
1. Change the constant `TEXT_MAX` at the top of the file.
2. If the change affects how inputs are processed, review `UserNodeFile.ports()` to ensure truncation logic remains correct.

### Adjusting the default subgraph structure
1. Modify the `nodes` or `links` array within `UserNodeFile.starterSubgraph()`.
2. If new node types are introduced, ensure they are compatible with the `subgraphPorts` logic or update the port mapping within `UserNodeFile.subgraph()`.

## Contracts & pitfalls
- When parsing raw data via `UserNodeFile.from()`, inputs are truncated to `TEXT_MAX` (400) and `GLSL_MAX` (20000).
- When processing inputs in `UserNodeFile.ports()`, if the input type is not in `TYPES`, it defaults to 'float'.
- For input ports, if `p.implicit` exists and matches a key in `IMPLICIT_INPUTS`, it is assigned; otherwise, it is ignored.
- The `subgraph` method assumes that `p.type` in the graph ports is either 'dynamic' or a concrete type; 'dynamic' is mapped to 'float'.

## Configuration
No configuration.
