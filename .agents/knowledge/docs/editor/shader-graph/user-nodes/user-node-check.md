# User Node Check (`src/editor/shader-graph/user-nodes/user-node-check.ts`)

This file provides mechanisms to compile and test a `UserNode`'s GLSL code against a preview graph to catch compilation errors specific to the node's body.

## Look here to
- determine if a `UserNode` compiles correctly before saving it
- find out how to test a `UserNode`'s output for a specific port (`shown`)
- see how WebGL errors are mapped back to line numbers within the node's GLSL body
- understand the structure of the test graph used for compilation
- check the required inputs for `tryUserNode` (e.g., `WebGL2RenderingContext`)

## Not here
- The definition of a `UserNode` itself (see `./user-node`)
- The definition of the graph structure (`GraphLink`, `GraphNode`, `ShaderGraph` in `../model/graph-types`)
- The core graph compilation logic (`compileShaderGraph` in `../compiler/graph-compiler`)
- The definition of the output node (`OUTPUT_NODE` in `../nodes/output-node`)

## How it works
### Trial Graph Construction
1. `trialGraph` constructs a minimal `ShaderGraph` containing the user node and an output node.
2. It determines if the node's output matches the `shown` port to link to either 'lit' or 'base_color' on the output node.
3. It iterates over texture inputs, creating a 'property.texture' node for each and linking it to the user node's input port.
4. The resulting `ShaderGraph` is returned.

### Node Trial Execution
1. `tryUserNode` first calls `trialGraph` to build the test graph.
2. It then calls `compileShaderGraph` using the trial graph and a resolver function that looks up node types via `NodeRegistry`.
3. If compilation succeeds and a `WebGL2RenderingContext` (`gl`) is provided, it generates the fragment shader using `previewFragment`.
4. `glslErrors` is called, which uses the provided `gl` context to compile the shader and retrieve the info log.
5. Finally, `parseGlslLog` processes the log, using `bodyStart` to map WebGL error line numbers relative to the node's body.

### GLSL Error Parsing
1. `glslErrors` creates and compiles vertex and fragment shaders using `PREVIEW_VERTEX` and the generated fragment shader.
2. It retrieves the shader info log.
3. `parseGlslLog` iterates over the log lines, filtering out compilation status messages.
4. For matching error lines, it calculates the line number relative to the node's body start position determined by `bodyStart`.

## Changing it
### Adjusting the Test Graph Structure
1. Modify `trialGraph` to include or exclude specific input ports or nodes in the constructed `ShaderGraph`.
2. If changing the output mapping, update the logic within `trialGraph` that checks `node.outputs.some((p) => p.id === shown)`.
3. Ensure any new required nodes are correctly registered or instantiated within `trialGraph`.

### Modifying Error Reporting Logic
1. Change the error parsing logic in `parseGlslLog` to handle different error formats.
2. If the mapping of line numbers needs adjustment, modify how `bodyStart` is calculated or how the offset is applied in `parseGlslLog`.
3. If the preview shader source changes, update the logic in `glslErrors` that calls `previewFragment`.

## Contracts & pitfalls
- `tryUserNode` returns `compiled: null` if `gl` is null or if `compileShaderGraph` fails, even if WebGL errors are present.
- `glslErrors` relies on `PREVIEW_VERTEX` being correct for the preview fragment shader.
- `parseGlslLog` assumes the error log format starts with `ERROR: \d+:\d+:` and that the body lines are contiguous after the node body start marker.
- `bodyStart` returns -1 if the `USER_BODY_MARK` is not found in the fragment shader, which affects line number accuracy.

## Configuration
No configuration.
