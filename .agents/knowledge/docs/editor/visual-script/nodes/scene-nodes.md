# Scene Nodes (`editor/visual-script/nodes/scene-nodes.ts`)

This file defines the static collection of available visual script nodes specifically related to scene querying and entity retrieval.

## Look here to
- Add a new scene-related query node to the visual scripting system.
- Modify how `scene.find_by_tag` retrieves entities based on a provided tag.
- Change the logic for finding a specific behaviour by name using `scene.find_behaviour`.
- Update the default behavior or output type for any existing scene node.

## Not here
- The definition of a node structure (`VsNodeDef`): defined in `./vs-node-definition`.
- The overall execution context or how nodes are processed: handled by the visual script runner (implied by `ctx`).

## How it works
### Defining Scene Nodes
1. The constant `SCENE_NODES` is initialized as an array of `VsNodeDef` objects.
2. Each object in the array defines a specific node type (e.g., `scene.find_by_tag`).
3. For each node, the `eval` function dictates the runtime logic, which constructs a string expression that is executed within the context (`ctx`) to produce the node's output.

### Scene Query Flow (e.g., `scene.find_by_tag`)
1. The node receives input parameters (e.g., `tag` from `ctx.input('tag')`).
2. The `eval` function constructs a string expression referencing the scene context (`this.scene?.getEntitiesByTag(...)`).
3. The resulting string expression is returned, which will be evaluated later to populate the `entities` output.

## Changing it
### Adding a new scene query node
1. Define a new object conforming to `VsNodeDef` structure.
2. Assign a unique `type` and `category` (e.g., 'scene').
3. Define required `inputs` and expected `outputs` for the new node.
4. Implement the `eval` function, ensuring it correctly accesses scene context via `ctx` or `this.scene`.

## Contracts & pitfalls
- The `eval` functions return strings that are expected to be executable expressions within the visual script runtime environment.
- The logic relies heavily on the existence and structure of `this.scene` and its properties (`getEntitiesByTag`, `objects`).
- The `scene.find_behaviour` and `scene.find_behaviours` nodes rely on string interpolation for class/constructor names, which must match exactly what is present in the scene objects.

## Configuration
No configuration.
