# Graph Compiler (`src/editor/shader-graph/compiler/graph-compiler.ts`)

This file is responsible for traversing a `ShaderGraph`, resolving dependencies, and generating the final GLSL code structure (`CompiledShaderGraph`) by emitting GLSL statements from each node in the correct execution order.

## Look here to
- How to check if a graph has zero or multiple output nodes before compilation starts?
- Where to find the execution order of nodes when compiling a `ShaderGraph`?
- How to handle type mismatches during input resolution for a node?
- What to check for if the graph contains a cycle?
- How to modify the GLSL output by injecting custom statements via `GlslSink`?
- How to determine if a node is restricted to vertex or pixel stages?

## Not here
- The definition of a `ShaderGraph` or its constituent nodes ([../model/graph-types.md]).
- The specific implementation details of individual node logic (e.g., how a specific node calculates its output) ([../nodes/node-definition.md]).
- The structure of the engine's compiled shader representation ([omega-game-engine.md]).

## How it works
### Compiling a Shader Graph
1. The function `compileShaderGraph` is called with a `ShaderGraph` and a `NodeLookup`.
2. It first checks for the presence of exactly one output node using `outputNodeOf`. If zero or more than one exists, compilation fails immediately with a specific problem.
3. It determines the execution order using `orderFrom`, which also detects cycles. If a cycle exists, compilation fails.
4. The graph is processed sequentially according to the determined execution `order`.
5. For each node in `order`, `defOf` retrieves its definition, and checks are run for stage restrictions (`lit_only`, `pixel_only`) and scene reading (`readsScene`).
6. `emitNode` is called for each node, which resolves inputs using `resolveInputs`, creates an `EmitContext`, calls the node's emission logic (`def.emit`), and records the resulting values and types in the `EmitEnv`.
7. After all nodes are processed, checks are performed for texture unit limits.
8. If successful, the final `CompiledShaderGraph` is constructed, including vertex stage compilation if vertex nodes exist, using `writer.body('vertex', ...)` and `writer.body('fragment', ...)`.

### Determining Vertex Shader Structure
1. If vertex stages exist (`stages.vertex.size`), the code checks for links to the output node's vertex port.
2. It checks if the shape node (`shaped`) is present and if there are links to its position or offset ports.
3. The vertex body is constructed using `writer.body('vertex', ...)` and includes logic to apply offsets if links exist.

## Changing it
### Changing Shader Graph Compilation Flow
1. Modify the logic within `compileShaderGraph` to alter the sequence of checks (e.g., moving the texture unit check before cycle detection).
2. If changing the flow, ensure that the resulting `CompileResult` structure remains compatible with consumers.
3. If altering the order or dependency resolution, review `orderFrom` and `linksByInput` to ensure correctness.

### Modifying Node Emission Behavior
1. To change how a node emits GLSL, modify the specific emission function provided to `emitNode` (which defaults to `def.emit`).
2. If you need to alter how values are kept across nodes, adjust the logic inside `emitNode` concerning `env.used.has(...)` and `!isSimple(expr)`.
3. If you need to change how inputs are resolved, modify `resolveInputs` to alter how `canConnect` or `typeOfSize` are used.

## Contracts & pitfalls
- The compilation relies heavily on the `NodeRegistry` being complete for all node types present in the graph. If a node type is missing, it results in a `missing_user_node` or `unknown_node` problem.
- The `compileShaderGraph` function assumes the output node is the sole determinant of the graph's primary output structure.
- The `GlslSink` contract must be strictly adhered to; attempting to use `property` or `global` with conflicting names will result in a conflict problem.
- The vertex shader construction relies on specific link patterns (e.g., `position`, `offset`) from the shape node to correctly generate the vertex body.

## Configuration
No configuration.
