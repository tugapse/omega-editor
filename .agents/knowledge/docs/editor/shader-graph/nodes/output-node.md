# Output Node (`src/editor/shader-graph/nodes/output-node.ts`)

This file defines the structure and behavior of the 'output.surface' node, which dictates how the results of a shader graph are mapped to the engine's material surface properties.

## Look here to
- Define which material fields are exposed by the output node (e.g., baseColor, alpha).
- Change the default rendering mode ('lit' vs 'unlit') for the graph output.
- Modify how the graph interacts with scene fog based on the 'fog' setting.
- Alter the vertex offset behavior by changing the 'vertex_reach' setting.
- Understand how the node emits shader code based on input connections and selected modes.

## Not here
- The definition of a generic node or port structure: found in [./node-definition.ts](/src/editor/shader-graph/nodes/node-definition.md).
- The specific implementation of how the engine reads the resulting `GraphOutput` fields: referenced in the comment for 'vertex_offset'.

## How it works
### Emitting Shader Code
1. The `emit` function is called with a context (`ctx`).
2. It reads the selected `mode` from `ctx.setting('mode')`.
3. If `mode` is 'lit' and `ctx.setting('fog')` is 'off', it declares `#define GRAPH_NO_FOG`.
4. It iterates through `OUTPUT_FIELDS`:
    a. If the field has no name (`!f.field`) or no input value (`!ctx.given(f.id)`) or the mode doesn't match the field's allowed modes, it skips.
    b. It emits the assignment `o.${f.field} = ${ctx.input(f.id)};`.
    c. If the field is 'lit_color', it declares `#define GRAPH_LIT_COLOR`.
5. It returns an empty object `{}`.

## Changing it
### Adding a new material output field
1. Add a new entry to the `OUTPUT_FIELDS` array, specifying `id`, `field`, `labelKey`, and `type`.
2. If the new field is mode-dependent, ensure it is added to the `modes` array in the definition.
3. If the new field requires special shader code emission logic (like `lit_color`), modify the `emit` function accordingly.

### Changing the default rendering mode
1. Modify the `default` value within the 'mode' setting definition in `OUTPUT_NODE`.
2. Update the options in the 'mode' setting if new modes are introduced.

## Contracts & pitfalls
- The `emit` function relies on `ctx.given(f.id)` to determine if an input value is present; if this check is bypassed, the resulting shader code may be incomplete.
- The 'vertex_offset' field is explicitly noted as being read by the vertex stage and not written to `GraphOutput`.
- The `emit` function relies on the string comparison of `ctx.setting('mode')` against 'lit' and 'unlit'.
- The `default` for 'vertex_reach' is an array `[1]`, which must be respected if the engine expects an array for this setting.

## Configuration
No configuration.
