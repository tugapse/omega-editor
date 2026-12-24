# Output Node (`src/editor/shader-graph/nodes/output-node.ts`)

This file defines the structure and behavior of the surface output node within the shader graph, dictating which material properties are exposed and how the shader code is generated based on node settings.

## Look here to
- How do I change which material properties are exposed as inputs on the output node?
- Where is the logic to conditionally define `#define GRAPH_NO_FOG` based on node settings?
- What are the default values for the `mode` and `fog` settings on the output node?
- How is the shader code generated for the output node using `ctx.line()`?

## Not here
- The definition of `NodeDef` or `PortDef`: found in `./node-definition`.
- The specific types for inputs like `vec3` or `float`: defined in `./node-definition`.

## How it works
### Generating Shader Code
1. The `OUTPUT_NODE.emit` function is called with a context (`ctx`).
2. It reads the `mode` setting from `ctx`.
3. If `mode` is `'lit'` and the `fog` setting is `'off'`, it calls `ctx.declare('graph_no_fog', '#define GRAPH_NO_FOG')`.
4. It iterates over `OUTPUT_FIELDS`.
5. For each field, it skips if it has no `field` name, if the input is not provided via `ctx.given(f.id)`, or if the field's `modes` do not include the current `mode`.
6. If conditions are met, it generates the line `o.${f.field} = ${ctx.input(f.id)};` using `ctx.line()`.
7. If the field ID is `'lit_color'`, it calls `ctx.declare('graph_lit_color', '#define GRAPH_LIT_COLOR')`.
8. The function returns an empty object `{}`.

## Changing it
### Modifying exposed material properties
1. Modify the `OUTPUT_FIELDS` array in `src/editor/shader-graph/nodes/output-node.ts`.
2. Add or remove an object defining the desired `field`, `type`, and `labelKey`.
3. Ensure the `field` name matches a valid field in the engine's `GraphOutput`.

### Changing the default behavior for fog
1. Modify the `default` value for the `fog` setting within `OUTPUT_NODE.settings`.
2. If changing the logic, modify the conditional check inside `OUTPUT_NODE.emit` where `ctx.setting('fog') === 'off'` is evaluated.

## Contracts & pitfalls
- The `field` property in `OUTPUT_FIELDS` must correspond exactly to a field in the engine's `GraphOutput` structure.
- The `mode` setting must be one of `'lit'` or `'unlit'` for the conditional logic in `emit` to behave as expected.
- The `vertex_offset` field has an empty `field` string and is explicitly noted as being read by the vertex stage, not written to `GraphOutput`.
- The `emit` function relies on `ctx.given(f.id)` to determine if an input is connected; if not connected, the field is skipped.

## Configuration
No configuration.
