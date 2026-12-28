# VisualScriptGraph Compiler (`src/editor/visual-script/compiler/vs-compiler.ts`)

This file is responsible for translating a structured `VisualScriptGraph` object into a complete, runnable TypeScript class definition (`ScriptBehaviour`) suitable for runtime execution.

## Look here to
- How to change the default class name if `graph.className` is empty?
- Where is the logic for detecting data cycles or execution cycles within the graph?
- How to modify the structure of the emitted `onStart`, `update`, or `onStop` methods?
- What inputs must be valid for the graph to compile successfully (e.g., variable names)?
- How are physics contact events wired into the compiled script?
- How to add custom scene-level event listeners to the compiled class?

## Not here
- The definition of a `VisualScriptGraph` or its constituent parts (nodes, links, variables): defined in `../model/vs-types`.
- The specific implementation of node evaluation logic (`def.eval`): defined within `VsNodeDef`.
- The logic for generating field names from `ScriptVariable`: handled by `variableFieldName` in `../nodes/variable-nodes`.
- The runtime environment setup for the compiled code (e.g., `ScriptBuildService`): referenced in the file's documentation.

## How it works
### Compiling a Graph to TypeScript
1. Initialization: The function iterates over all nodes in the `graph` to build maps (`byId`, `defs`) and determine all input/output port types (`portTypes`).
2. Validation: It validates the `className` and checks for duplicate or invalid names in `graph.variables`.
3. Link Indexing: It processes `graph.links`, separating them into data links (`dataLinkTo`) and execution links (`execLinkFrom`) based on whether the source port type is executable (`isExecType`).
4. Context Setup: For each node's event body, `emitEventBody` is called. This function recursively resolves inputs using `resolveInput` (which uses `evalPureNode` for data flow) or uses literal values from node settings.
5. Execution Flow: `emitExecFrom` traverses execution links, calling the next node's execution logic (`nextDef.exec`) while tracking execution cycles.
6. Lifecycle Emission: The compiler finds nodes corresponding to 'onStart', 'update', and 'onStop' events, generating the respective method bodies. It also compiles specialized blocks for physics contacts and custom events.
7. Field Emission: It iterates through `graph.variables`, emitting field declarations and applying decorators based on variable properties.
8. Final Assembly: If no problems exist, it collects all necessary imports, constructs the `metadata` block, and joins all sections into the final TypeScript string.

### Handling Physics Contact Events
1. The compiler checks for nodes configured with specific contact event methods (`collisionEnter`, etc.).
2. For each matching node, `emitEventBody` generates the event logic.
3. These blocks are wrapped in an `if (${spec.cond})` structure and added to `contactBlocks`.
4. If any contact blocks exist, the compiler adds setup code to `onStart` to override `ColliderBehaviour.onContact`.

### Handling Custom Scene Events
1. The compiler filters nodes marked with the 'custom' event method.
2. For each custom node, it generates a unique handler function (`_evt_node.id`) and registers it with a scene event bus (`__vsEvents`) in `onStart`.
3. It generates cleanup code in `onStop` to unsubscribe these handlers.

## Changing it
### Modifying Data Flow Resolution
1. Locate `resolveInput` within `emitEventBody`.
2. Adjust the logic if you need to change how a link's source expression (`expr`) is cast based on the determined `fromType`.
3. Ensure that the `portTypes` map is correctly populated during the initial graph iteration if new port types are introduced.

### Altering Lifecycle Method Ordering
1. Examine the final section where `methods` are built.
2. Change the order in which `startNode`, `updateNode`, and `stopNode` are processed to alter the sequence of emitted methods.

### Changing Variable Field Decorator Behavior
1. Modify the logic within the loop over `graph.variables` in `compileVisualScript`.
2. If a new decorator type is needed, add a new `if` block to check the variable's properties (`v.type`, `v.range`, etc.) and add the corresponding import to the `imports` set.

## Contracts & pitfalls
- The `portTypes` map must be fully populated before any link processing occurs, as it dictates type safety for `castTsExpr`.
- Data cycles (`data_cycle`) are detected via `visitingData` set within `evalPureNode`; if a cycle is detected, the output defaults to `'undefined'` and a problem is logged.
- Execution cycles (`exec_cycle`) are detected via `visitingExec` set within `emitExecFrom`; this prevents infinite recursion during execution flow traversal.
- The compilation relies on `VsNodeRegistry.forNode` successfully finding a definition; failure results in an `unknown_node` problem.
- The `makeContext` function assumes that if a node has an output bound in `eventDef.event.outputs`, the bound expression takes precedence over any evaluation result.

## Configuration
No configuration.
