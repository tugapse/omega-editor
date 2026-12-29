# BodyWriter (`src/editor/shader-graph/compiler/body-writer.ts`)

This class manages the construction and tracking of GLSL code statements and declarations for a shader, distinguishing between 'vertex' and 'fragment' stages.

## Look here to
- How to generate a temporary variable assignment (`temp`) in the shader body.
- How to define a custom variable that is used across both vertex and fragment stages (`interpolate`).
- Where to append a specific line of code (`line`) associated with a particular node.
- How to retrieve all necessary declarations for a specific shader stage (`declarations`).

## Not here
- The definition of shader stages: defined by the `Stage` type ('vertex' | 'fragment').
- The mapping from `PortType` to GLSL types: handled by `glslType` from `../model/port-types`.
- The structure of the shader graph nodes: managed externally, as this class only writes the output.

## How it works
### Writing a temporary variable
1. Call `temp(type, expr)` to generate a temporary variable name (`t0`, `t1`, etc.).
2. The method calls `line()` internally to record the assignment statement (`glslType(type) name = expr;`) associated with the current node (`this.node`).
3. The generated name is returned for use in subsequent expressions.

### Interpolating between stages
1. Call `interpolate(type, expr)` to create a shared variable.
2. This method calls `declare()` twice: once for the 'vertex' stage (`out ...`) and once for the 'fragment' stage (`in ...`).
3. It then calls `line()` to record the assignment (`name = expr;`) specifically for the 'vertex' stage.
4. The shared variable name is returned.

### Generating the body content
1. Call `body(stage, nodes, after)` to compile the statements for a given `stage` and set of `nodes`.
2. It filters `this.lines` to find statements whose `only` matches the `stage` or whose `only` is undefined, and which are associated with a node in the input `nodes` set.
3. It prepends the filtered statements (`own`) with any provided `after` statements, formats them with 4-space indentation, and joins them into a single string.

## Changing it
### Modifying how temporary variables are named
1. Change the naming convention logic inside `temp(type, expr)` to alter the prefix or numbering scheme.
2. Ensure that any code consuming the returned temporary name is updated to match the new naming pattern.

### Changing interpolation behavior
1. Modify `interpolate(type, expr)` to change how the 'vertex' or 'fragment' declarations are constructed (e.g., changing `out` to `in` or vice-versa).
2. If the interpolation logic needs to affect how the variable is used in the body, update the logic in `body()` to account for the new declaration type.

## Contracts & pitfalls
- The `BodyWriter` relies on `this.node` being correctly set via `at(nodeId)` immediately before any writing operation (`temp`, `line`, `declare`).
- `declare` updates the internal `this.declared` map; if multiple nodes write to the same key, all nodes are recorded in the `nodes` set for that key.
- The `body()` method relies on the `only` property in `this.lines` being correctly set to filter statements belonging only to one stage.

## Configuration
No configuration.
