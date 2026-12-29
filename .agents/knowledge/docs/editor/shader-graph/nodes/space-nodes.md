# Space Nodes (`editor/shader-graph/nodes/space-nodes.ts`)

This file defines the `SPACE_NODES` structure, which implements a vector transformation node allowing inputs to be converted between different coordinate spaces (object, world, view, tangent) and different geometric kinds (point, direction, normal).

## Look here to
- How do I change the default coordinate space conversion logic for the `vector.transform` node?
- Where is the definition for the `BASIS` matrix used in tangent space transformations?
- How can I modify the default behavior if the 'from' and 'to' spaces are the same?
- What are the available coordinate spaces (`object`, `world`, `view`, `tangent`) and kinds (`point`, `direction`, `normal`)?

## Not here
- The definition of `NodeDef` and `EmitContext` is in `./node-definition`.
- The specific matrix functions like `graphObjectMatrix()` or `graphViewMatrix()` are assumed to be available in the execution context.

## How it works
### Executing the Vector Transform Node
1. The `emit` function is called with an `EmitContext` (`ctx`).
2. It retrieves the selected `from` space, `to` space, and `kind` using `choice` against the node's settings.
3. If `from` equals `to`, the node outputs the input vector directly (`ctx.input('in')`).
4. If spaces differ, it calculates the transformation by first calling `toWorld(from, kind, ctx.input('in'))` to get the vector in world space, and then calling `fromWorld(to, kind, ...)` to convert that world space vector into the target space.

### Calculating World Space Conversion (`toWorld`)
1. The `toWorld` function takes the source space, kind, and input vector string (`v`).
2. It uses a `switch` statement on the `space` parameter.
3. For 'object' space, it applies matrix multiplications involving `graphObjectMatrix()` based on the `kind`.
4. For 'view' space, it applies matrix multiplications involving `graphViewMatrix()` based on the `kind`.
5. For 'tangent' space, it uses the pre-defined `BASIS` matrix combined with the input position (`i.position`).

### Calculating Space Conversion from World (`fromWorld`)
1. The `fromWorld` function takes the target space, kind, and world vector string (`v`).
2. It uses a `switch` statement on the `space` parameter.
3. For 'object' space, it applies inverse matrix multiplications involving `graphObjectMatrix()` based on the `kind`.
4. For 'view' space, it applies matrix multiplications involving `graphViewMatrix()` based on the `kind`.
5. For 'tangent' space, it uses the inverse of the `BASIS` matrix combined with the input position (`i.position`).

## Changing it
### Altering the Tangent Space Basis Calculation
1. Modify the constant `BASIS` definition in `editor/shader-graph/nodes/space-nodes.ts`.
2. Ensure any dependent nodes that rely on the tangent space output are updated if the basis change affects their expected input format.

### Changing Default Node Behavior
1. Modify the `default` values within the `settings` array of the `SPACE_NODES` definition in `editor/shader-graph/nodes/space-nodes.ts`.
2. Update any associated configuration files or node templates that instantiate this node to reflect the new defaults.

## Contracts & pitfalls
- The `toWorld` and `fromWorld` functions rely on external functions like `graphObjectMatrix()` and `graphViewMatrix()` returning valid, invertible matrices for the transformations to succeed.
- The `BASIS` constant assumes specific tangent/bitangent/normal inputs (`i.tangent`, `i.bitangent`, `i.normal`) are available in the context when calculating tangent space conversions.
- The `choice` helper function defaults to `'object'` for 'from' and `'world'` for 'to' if the setting is missing or invalid.

## Configuration
No configuration.
