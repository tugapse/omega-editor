# RendererInspector (`src/editor/inspectors/renderer-inspector/renderer-inspector.ts`)

This component is responsible for displaying and managing the inspector panel for mesh rendering behaviours, including material settings, drawing properties, and shader configurations.

## Look here to
- How do I change the logic for determining if a behaviour should be shown in this inspector?
- Where is the logic to handle loading a mesh from a URI for a renderer?
- How can I modify the display logic for skinned vs. standard mesh renderers?
- What are the conditions under which this inspector displays material settings?

## Not here
- The core service for managing the editor state: ([editor/core/editor.service.md](/editor/core/editor.service.md)).
- The general panel structure for behaviours: ([editor/inspectors/behaviour-panel/behaviour-panel.md](/editor/inspectors/behaviour-panel/behaviour-panel.md)).
- The toggle panel component: ([editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md](/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md)).
- The material asset bar component: ([editor/materials/asset-bar/material-asset-bar.md](/editor/materials/asset-bar/material-asset-bar.md)).

## How it works
### Initializing the Inspector
1. The `RendererInspector` component is instantiated, receiving a `MeshRendererBehaviour` via the `renderer` `@Input`.
2. The input `renderer` is used to initialize an internal `RendererTarget` instance.
3. The component exposes the `behaviour` getter, which returns the bound `MeshRendererBehaviour`.

### Handling Mesh URI Loading
1. A call to `onMesh(uri: string)` is made, which attempts to call `this.renderer.useMeshUri(uri)`.
2. If successful, `this.editor.onSceneUpdated.emit(this.editor.scene)` is called to notify the editor of the scene change.
3. If an error occurs during `useMeshUri`, the error is logged to the console.

## Changing it
### Modifying which behaviours are inspected
1. Update the static `shows(behaviour: EntityBehaviour)` method in `RendererInspector`.
2. Ensure the constructor checks for `MeshRendererBehaviour` or `SkinnedMeshRendererBehaviour` are correct for the desired scope.

### Changing the mesh loading side effects
1. Modify the `onMesh(uri: string)` method to alter the error handling or the subsequent emission of `onSceneUpdated`.
2. If the side effect needs to be more complex, consider abstracting the emission logic into `EditorService` ([editor/core/editor.service.md](/editor/core/editor.service.md)).

## Contracts & pitfalls
- The `renderer` `@Input` must be provided and must be an instance of `MeshRendererBehaviour`.
- The `target` property relies on the input `renderer` being valid upon setting.
- `picksMesh` relies on checking `this.renderer.constructor === MeshRendererBehaviour`.
- `hasOwnMesh` relies on checking `!this.renderer.meshUri && !!this.renderer.mesh?.meshData`.
- `graphNeedsTransparent` assumes `this.graphMaterial` is available and checks `this.renderer.renderLayer !== RenderLayer.TRANSPARENT`.

## Configuration
No configuration.
