# Scene Nodes (`src/editor/shader-graph/nodes/scene-nodes.ts`)

This file defines a collection of `NodeDef` structures that allow shader graphs to read various properties from the 3D scene context, such as camera data, object transforms, screen coordinates, and lighting information.

## Look here to
- find the definition for the `scene.camera` node to get camera position and distance
- implement a node that reads the object's position or scale in the scene
- determine how to calculate the reflection direction for a ray
- see how to use scene depth information to calculate a fade factor
- locate the node definitions for main or ambient lighting inputs
- understand how to read the screen UV coordinates within a shader graph

## Not here
- The implementation details of the underlying GLSL functions like `graphSceneColor()` or `graphCameraForward()` (these are called from the node definitions).
- The definition of `NodeDef` or `PortDef` structures (found in `./node-definition`).
- The logic for rendering or processing the graph itself (see `main.ts`).

## How it works
### Scene Node Definition
The file defines several constant `NodeDef` objects (`CAMERA`, `OBJECT`, `SCREEN`, `MAIN_LIGHT`, etc.), each specifying its type, category, inputs, and outputs.
1.  **Input/Output Definition**: Each node defines its interface using `inputs` and `outputs` arrays, specifying port types (`vec3`, `float`, etc.).
2.  **Emission Logic**: The `emit` function for each node determines the GLSL code snippet that will be executed when the node is evaluated. For nodes like `MAIN_LIGHT`, the `emit` function accepts a context (`ctx`) to access input values (e.g., `ctx.input('normal')`).
3.  **Scene Reading**: Nodes like `SCENE_COLOR` and `SCENE_DEPTH` are marked with `readsScene: true` and use `SCENE_UV` to access scene data based on screen coordinates.
4.  **Final Export**: All defined nodes are collected into the `SCENE_NODES` array, which is exported for use elsewhere.

## Changing it
### Adding a new scene-reading node
1.  Define a new `NodeDef` constant, ensuring it has a unique `type` and `labelKey`.
2.  Define its required inputs using `PortDef` or existing definitions.
3.  Implement the `emit` function, using context (`ctx`) to call appropriate scene-reading GLSL functions (e.g., `graphScene...()`).
4.  Add the new node to the `SCENE_NODES` export array.

## Contracts & pitfalls
- Nodes relying on `readsScene: true` assume the rendering context provides valid scene data corresponding to the input UVs.
- `MAIN_LIGHT`'s `facing` output relies on the input normal being correctly passed and the `graphMainLightDirection()` being available.
- `DEPTH_FADE` uses `thicknessAt`, which calculates distance based on `graphSceneDistance` and `graphPixelDistance(i.position)`, requiring correct pixel coordinate context.
- `REFLECTED_DIR` assumes the existence of `i.viewDir` and `i.normal` in the evaluation context.

## Configuration
No configuration.
