# Node Definition (`editor/shader-graph/nodes/node-definition.ts`)

This file defines the structure and interface for a single node within a shader graph, detailing its ports, configurable settings, and the logic (`emit`) used to generate its GLSL code.

## Look here to
- define a new type of node category for the palette
- add a new type of setting (e.g., 'boolean' or 'matrix')
- understand how a node's output GLSL is generated via `emit`
- specify node properties like `permanent` or `graphOnly`
- implement node specialization logic using `specialize`
- define the structure for node inputs and outputs (`PortDef`)

## Not here
- The registry that lists all available nodes (see the system that uses this definition)
- The implementation of the shader graph compiler that calls `emit`
- The definition of `GraphMeshInput` or `GraphPropertyControl` (from `omega-game-engine`)

## How it works
### Node Definition Structure
1. A node is defined by an object conforming to `NodeDef`.
2. This definition includes metadata like `type`, `category`, and `labelKey`.
3. It specifies the node's I/O via `inputs` and `outputs` (which are arrays of `PortDef`).
4. It can optionally contain configurable parameters via `settings` (array of `SettingDef`).
5. The core logic is executed by calling `emit(ctx: EmitContext)`, which must return a `Record<string, string>` mapping output port IDs to their generated GLSL expressions.

### Node Specialization Flow
1. If a node implements `specialize?(node: GraphNode)`, this function is called.
2. `specialize` returns a specialized `NodeDef` based on the runtime `GraphNode` instance.
3. The system then uses this specialized definition to execute `emit`.

## Changing it
### Adding a new Node Category
1. Update the `NodeCategory` union type in `node-definition.ts` with the new category string.
2. Ensure the UI/palette system consuming this definition is updated to recognize the new category.

### Modifying Node Input/Output Behavior
1. Update the `PortDef` interface to include new optional fields if necessary.
2. Modify the `emit` implementation within the specific node definition to correctly use the new port data when calling `ctx.input(port)` or `ctx.inputType(port)`.

### Implementing Node Specialization
1. Add the `specialize` function to the `NodeDef` interface if it is not present.
2. Implement `specialize` in the specific node definition, returning a new `NodeDef` that reflects runtime state.
3. Ensure the calling system correctly handles the return value of `specialize` before calling `emit`.

## Contracts & pitfalls
- The `type` string in `NodeDef` must follow the format `"category.name"` and must never be renamed.
- The `labelKey` must be consistent across the node definition and the catalog system.
- The `emit` function must return a map where keys are output port IDs and values are valid GLSL expressions for those outputs.
- `PortDef.type` can be `PortType` or `'dynamic'`; the compiler must handle the implications of `'dynamic'`.
- `EmitContext.property` and `EmitContext.global` must be used correctly to register uniforms; failure to do so results in missing uniforms in the compiled shader.

## Configuration
No configuration.
