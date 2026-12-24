# Node Definition (`src/editor/shader-graph/nodes/node-definition.ts`)

This file defines the structural blueprints for nodes within a shader graph, detailing their ports, configurable settings, and the GLSL code they emit during compilation.

## Look here to
- What defines the structure of a node, including its inputs and outputs?
- How are node settings defined, especially for 'select' types?
- What is the `EmitContext` interface and how is it used to generate GLSL?
- Where are the different categories of nodes defined (e.g., 'math', 'lighting')?
- How is the `emit` function used to generate GLSL expressions for node outputs?

## Not here
- The list of all available node types and their specific implementations (this file defines the *definition*, not the instances).
- The actual graph structure or how nodes are connected (this is handled by `ShaderGraph` in `../model/graph-types`).
- The mechanism for registering these node definitions (this is handled by the registry mentioned in the file's overview).

## How it works
### Defining a Node Structure
1. A `NodeDef` is constructed, specifying its `type`, `category`, `labelKey`, and optional `label`/`description`.
2. It requires defining `inputs` (`PortDef[]`) and `outputs` (`PortDef[]`), which describe the node's interface.
3. Optional fields like `settings` (`SettingDef[]`), `single` (boolean), `readsScene` (boolean), and `litOnly` (boolean) further constrain the node's behavior.
4. The core logic is executed via the `emit(ctx: EmitContext): Record<string, string>` method, which uses the provided context to generate GLSL expressions for each output port.

### Node Specialization
1. If a node requires specialization, the `specialize?(node: GraphNode): NodeDef` function is called, which returns a specialized `NodeDef` based on the runtime `GraphNode` instance.

## Changing it
### Adding a new Node Category
1. Add a new string literal to the `NodeCategory` type definition.
2. Update any relevant UI or registry logic that consumes `NodeCategory` to handle the new type.

### Modifying Node Behavior via Emission
1. Modify the `emit(ctx: EmitContext): Record<string, string>` method on the target `NodeDef`.
2. Use the methods provided by `EmitContext` (e.g., `ctx.input(port)`, `ctx.setting(id)`) to access inputs, settings, and generate the required GLSL expression for each output port.

## Contracts & pitfalls
- The `type` string in `NodeDef` must match the structure expected by the registry; renaming it is forbidden ("never rename one").
- The `emit` function must return a `Record<string, string>` mapping output port IDs to their GLSL expressions.
- `EmitContext` methods like `property` and `global` must be used correctly to avoid name collisions reported by the context.
- `PortDef.type` can be `PortType` or `'dynamic'`, and the behavior of `'dynamic'` depends on the widest dynamic input.

## Configuration
No configuration.
