# Lighting Nodes (`editor/shader-graph/nodes/lighting-nodes.ts`)

This file defines the core set of nodes (`LIGHTING_NODES`) used within a shader graph specifically for calculating lighting effects like toon shading and custom light interactions.

## Look here to
- How to implement a node that calculates the final lit color based on normal input?
- Where is the definition for the `SHADOW` node logic?
- What inputs are required for the `HIGHLIGHT` node to generate a light output?
- How to add a new lighting calculation node to the graph system?

## Not here
- The definition of a generic node structure: provided by `./node-definition`.
- The overall graph execution flow: handled by the engine's graph-lighting.glsl.
- The main application entry point: see [main.md](/main.md).

## How it works
### Defining the Lighting Node Set
1. The file defines several `NodeDef` constants (`LIGHTING`, `SHADOW`, `LOCAL_LIGHTS`, `HIGHLIGHT`) which encapsulate specific lighting behaviors.
2. Each node requires a `normal` input (`NORMAL_IN`) and is marked `litOnly: true`, indicating it is only used in lit graphs.
3. The `emit` function within each node determines the GLSL code snippet that replaces the engine's default lighting when the node is used.
4. The exported array `LIGHTING_NODES` aggregates these definitions for use elsewhere in the graph system.

### Calculating Light Output (Example: LIGHTING Node)
1. The `LIGHTING` node receives the input normal `n` from the context (`ctx.input('normal')`).
2. It computes three outputs: `light`, `ambient`, and `amount`.
3. The `light` and `ambient` outputs are set to GLSL functions referencing the input normal (e.g., `graphDirectLight(${n})`).
4. The `amount` output calculates a dot product involving the direct light and a fixed color vector, used for cel shading intensity.

## Changing it
### Adding a new lighting calculation node
1. Define a new `NodeDef` constant following the structure of `LIGHTING`, `SHADOW`, etc., ensuring it has `litOnly: true` and accepts the necessary inputs (e.g., `NORMAL_IN`).
2. Implement the `emit` function to return the specific GLSL code snippet required for the new lighting effect.
3. Append the new node definition to the `LIGHTING_NODES` array export.

## Contracts & pitfalls
- All nodes defined here rely on the existence of the input `normal` port (`NORMAL_IN`).
- Nodes are strictly for lit graphs (`litOnly: true`).
- The `LIGHTING` node's `amount` output relies on a specific hardcoded color vector (`vec3(0.2126, 0.7152, 0.0722)`) for cel shading intensity calculation.
- The `HIGHLIGHT` node requires an optional `sharpness` float input, which defaults to `[200]`.

## Configuration
No configuration.
