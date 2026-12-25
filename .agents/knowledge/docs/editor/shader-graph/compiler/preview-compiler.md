# Preview Compiler (`src/editor/shader-graph/compiler/preview-compiler.ts`)

This file is responsible for compiling a specific subgraph of a ShaderGraph that feeds into a Preview node, generating a standalone shader output for visualization.

## Look here to
- How to isolate and compile only the inputs feeding a specific Preview node.
- What determines if the compiled preview shader should be 'lit' or 'unlit'.
- How to trace all nodes that contribute data upstream to a given Preview node.
- How to modify the set of nodes included when compiling a preview subgraph.

## Not here
- The definition of a `CompiledShaderGraph` or `ShaderGraph` structure.
- The core logic for compiling a graph, which is handled by `compileShaderGraph` ([./graph-compiler.md]).
- The definition of node types, such as `OUTPUT_NODE` ([../nodes/output-node.md]).

## How it works
### Calculating Upstream Nodes
1. Call `upstreamOf(graph, nodeId)` starting from the `nodeId` (the Preview node) to traverse all connected nodes backward through `graph.links`.
2. The resulting set `keep` contains all necessary node IDs.

### Compiling the Preview Subgraph
1. Check if an input link exists for the `nodeId` where `l.to.node === nodeId` and `l.to.port === 'in'`. If not, return `null`.
2. Determine the set of nodes (`nodes`) and links (`links`) that are within the `keep` set, excluding the `OUTPUT_NODE` type.
3. Call `subgraphNeeds({ nodes, links }, lookup)` to determine if the subgraph requires lighting information (`lit`).
4. Create a synthetic `GraphNode` (`surface`) representing the preview output, setting its `values.mode` based on the `lit` flag.
5. Create a synthetic link connecting the original input link's source to the new `PREVIEW_SURFACE` node, setting the port to `'lit_color'` or `'base_color'` based on `lit`.
6. Call `compileShaderGraph` with the combined nodes and links, and return the resulting `.compiled` property.

## Changing it
### Modifying the Preview Output Mode
1. Change the logic within `compilePreview` that determines the port name for the synthetic link (e.g., changing `'lit_color'` to another port name).
2. Ensure the `OUTPUT_NODE` type used in the synthetic `surface` node is appropriate for the desired output mode.

### Including/Excluding Nodes in Preview Compilation
1. Adjust the filtering logic in `compilePreview` when creating the `nodes` array to include or exclude specific node types or IDs.
2. If excluding nodes, ensure the `upstreamOf` function correctly identifies all necessary dependencies.

## Contracts & pitfalls
- The function `compilePreview` relies on the existence of an input link to the `nodeId` on the `'in'` port; otherwise, it returns `null`.
- The `upstreamOf` function assumes a directed graph structure defined by `graph.links`.
- The synthetic output node uses `PREVIEW_SURFACE` (`\u0000node-preview`) as its ID, which must remain unique for this compilation context.

## Configuration
No configuration.
