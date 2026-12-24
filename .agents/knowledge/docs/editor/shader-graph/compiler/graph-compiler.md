# Graph Compiler (`src/editor/shader-graph/compiler/graph-compiler.ts`)

This file is responsible for traversing a `ShaderGraph`, resolving node dependencies, and generating the final GLSL code structure (`CompiledShaderGraph`) by emitting node logic into a body writer.

## Look here to
- check if a graph has exactly one output node before compilation begins
- determine the compilation order of nodes starting from the graph's output
- find out why a node fails to compile (e.g., type mismatch, cycle detection)
- see how GLSL declarations (properties/globals) are collected during compilation
- understand how vertex shader generation is handled when the output node specifies vertex reach
- find the function to compile a graph given a custom node lookup mechanism

## Not here
- The definition of a node's kind, which is found in the node registry ([../nodes/node-registry.md](../nodes/node-registry.md)).
- The structure of the final compiled graph, which is defined in `omega-game-engine`.
- The specific logic for how individual nodes emit GLSL, which is provided by the node definition itself (via `def.emit`).

## How it works
### Initial Validation and Setup
1. Check if the `ShaderGraph` has zero output nodes; if so, compilation fails with 'no_output'.
2. Check if the `ShaderGraph` has more than one output node; if so, compilation fails with 'many_outputs'.
3. Determine the compilation order using `orderFrom(graph, output.id)` and check for cycles; if a cycle exists, compilation fails with 'cycle'.
4. Initialize `BodyWriter`, `PropertyTable`, and `GlobalTable`.
5. Determine `mode` ('unlit' or 'lit') based on the output node's 'mode' value.
6. Determine the set of nodes that read scene data (`readsScene`) and the stages (vertex/fragment) involved using `stagesOf(graph, output.id)`.
7. Iterate through nodes in the determined `order`:
    a. Retrieve the node's definition using `defOf(node, lookup)`. If missing, record an unknown node problem.
    b. Check for compile-time constraints: `def.readsScene` combined with fragment stage check sets `readsScene` to true. Check for 'lit_only' or 'pixel_only' violations.
    c. Call `emitNode(node, def, env, ...)` to generate GLSL for the node.
8. After iteration, check if the number of texture properties exceeds `GRAPH_TEXTURE_UNITS.length`; if so, record 'too_many_textures'.
9. If no problems exist, construct the `CompiledShaderGraph`, including vertex shader details if the output node has a vertex reach offset.

### Emitting a Single Node
1. Call `resolveInputs(node, def, ...)` to determine the resolved types for all inputs.
2. Create an `EmitContext` using `contextFor(node, def, types, env, report)`, which provides methods to access inputs, settings, and sink GLSL functions.
3. Execute the node's emission function: `emit.call(def, ctx)`.
4. For each output port, record the resolved type in `env.portTypes`.
5. If the output expression is defined, store it in `env.values`, using `env.sink.temp` if the value is complex (not simple) and the output is not a texture.

## Changing it
### Modifying the compilation flow for a specific stage
1. Locate the main loop in `compileShaderGraph` where nodes are iterated over using `order`.
2. Insert logic before `emitNode` to conditionally skip processing for certain node types or stages.
3. Ensure any new conditional logic correctly interacts with the `readsScene` flag if scene reading is involved.

### Altering how input values are resolved for a node
1. Modify the `contextFor` function to change how `input(id)` resolves values.
2. If changing input resolution, you must also update `resolveInputs` to ensure the new logic correctly determines `types.byPort` and `types.dynamicType`.

## Contracts & pitfalls
- The compilation relies heavily on the `orderFrom` function to guarantee topological sorting; cycles will halt compilation.
- `emitNode` assumes that if a value is complex (not simple), it must be materialized into a temporary variable using `env.sink.temp` if it's not a texture.
- The vertex shader generation is conditional on finding a specific offset on the output node (`vertex_reach`).
- `resolveInputs` relies on `portTypes` being populated correctly by preceding nodes; type mismatches are reported but do not halt the entire compilation unless they are critical.

## Configuration
No configuration.
