# Property Nodes (`src/editor/shader-graph/nodes/property-nodes.ts`)

This file defines the building blocks for material properties and global shader values within the graph system, including nodes for standard properties, controlled inputs (switches/sliders), and global overrides.

## Look here to
- define a new type of property node (e.g., adding a new `PortType`)
- implement a new way to control a property value (e.g., a new control function for `controlled`)
- change the default values for existing property types like `vec4` or `color`
- modify how a property node emits its value when it lacks a name
- add a new global shader variable type

## Not here
- The definition of `GraphPropertyControl` is imported from `omega-game-engine`.
- The core logic for property retrieval (`ctx.property`) is assumed to exist elsewhere.
- The definition of `NodeDef`, `PortDef`, and `SettingDef` are imported from `./node-definition`.

## How it works
### Creating a standard property node
1. Call `property(kind, value)` to generate a `NodeDef` for a basic property (e.g., `float`, `vec4`, `texture`).
2. The `emit` function checks if the node has a name; if not, it emits a problem and returns a zero/default value.
3. If named, it calls `ctx.property(name, kind, ctx.setting('value'))` to retrieve the actual value, falling back to a zero/default if retrieval fails.

### Creating a controlled property node
1. Call `controlled(name, value, extra, control)` to generate a `NodeDef` for a property that is controlled by another mechanism (like a switch or slider).
2. The `emit` function checks for a name; if missing, it emits a problem and returns `'0.0'`.
3. If named, it calls `ctx.property(own, 'float', ctx.setting('value'), control(ctx))` to get the value, falling back to `'0.0'`.

### Creating a global property node
1. Call `global(kind, value)` to generate a `NodeDef` for a shader-wide constant.
2. The `emit` function checks for a name; if missing, it emits a problem and returns a zero/default value.
3. If named, it calls `ctx.global(name, type, ctx.setting('value'))` to retrieve the global value, falling back to a zero/default if retrieval fails.

## Changing it
### Adding a new standard property type
1. Define the new `PortType` and its corresponding `NodeValue`.
2. Update the `PropertyKind` type union in `property-nodes.ts`.
3. Update the `PROPERTY_NODES` array in `property-nodes.ts` to include a new call to `property(newKind, defaultValue)`.

### Implementing a new control mechanism (e.g., a new slider type)
1. Define the new control logic function that returns a `GraphPropertyControl`.
2. Call `controlled('new_name', newSettingDef, newExtra, newControlFunction)` to instantiate the new node type.
3. Add the resulting node to the `PROPERTY_NODES` array if it should be available by default.

## Contracts & pitfalls
- The `emit` functions rely on `ctx.property` and `ctx.global` successfully resolving the value based on the provided name and settings. If these fail, the node falls back to a hardcoded zero/default value.
- The `property` node requires a non-empty `name` setting to avoid emitting a `property_without_name` problem.
- The `global` node requires a non-empty `name` setting to avoid emitting a `global_without_name` problem.
- The `controlled` node requires a non-empty `name` setting to avoid emitting a `property_without_name` problem.

## Configuration
No configuration.
