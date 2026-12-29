# Cubemap Nodes (`src/editor/shader-graph/nodes/cubemap-nodes.ts`)

This file defines the `texture.cubemap` node structure, which allows sampling a cubemap texture based on either a calculated direction or a specific face of the cubemap.

## Look here to
- How to change the default behavior when the 'cubemap' input is not linked.
- Where to modify the options available for the 'mode' setting (direction vs. specific side).
- How to alter the underlying GLSL calculation used by the `through` helper function.
- How to change the default values for the 'level' (blur) input.

## Not here
- The definition of `CUBEMAP_SIDES` or `CubemapSideInfo` (defined in `omega-game-engine`).
- The definition of `NodeDef` or `literal` (imported from sibling/utility files).

## How it works
### Sampling a Cubemap Texture
1. The `emit` function checks if the `cubemap` input is linked; if not, it emits a default white output and reports a `cubemap_not_linked` problem.
2. If linked, it determines the sampling direction: it finds the `CubemapSideInfo` corresponding to the `mode` setting, and if found, calculates the direction using the `through` function with the input `uv`. If no side is selected, it uses the input `direction`.
3. It then calls `textureLod` using the linked cube, the calculated `direction`, and the input `level`.
4. Finally, it returns the resulting `vec4` (rgba), `vec3` (rgb), and `float` (alpha) outputs.

## Changing it
### Changing the default cubemap sampling mode
1. Modify the `default` value in the `settings` array for the `mode` setting.
2. If changing the default requires a new option, update the options array in the `settings` definition.

### Altering the fallback output when cubemap is missing
1. Modify the return statement within the `if (!cube)` block inside the `emit` function.
2. Adjust the values passed to `ctx.problem` if a different error code is required.

## Contracts & pitfalls
- The `emit` function relies on `ctx.linked('cubemap')` to determine if sampling can proceed; failure to link results in a hardcoded default output.
- The `through` function assumes `side.forward`, `side.right`, and `side.up` are valid `readonly number[]` arrays convertible to `vec3` via `literal`.
- The `mode` setting must correspond to an ID present in `CUBEMAP_SIDES` for the `through` function to execute correctly.

## Configuration
No configuration.
