# RendererInspector (`src/editor/inspectors/renderer-inspector/renderer-inspector.ts`)

This component is responsible for displaying and managing the inspector panel settings specifically for mesh rendering behaviours, such as `MeshRendererBehaviour` and `SkinnedMeshRendererBehaviour`.

## Look here to
- determine if this component should be used for a specific `EntityBehaviour`
- understand how to programmatically set the mesh URI for the renderer
- find the source for the drawing and shadow settings sections
- see how the `renderer` input property is processed into a `RendererTarget`
- check which behaviours this inspector supports (`MeshRendererBehaviour` vs `SkinnedMeshRendererBehaviour`)

## Not here
- The core logic for entity behaviour management: found in [editor/inspectors/behaviour-panel/behaviour-panel.md](/editor/inspectors/behaviour-panel/behaviour-panel.md).
- The global editor state management: handled by [editor/core/editor.service.md](/editor/core/editor.service.md).
- The language translation mechanism: defined in [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initialization and Input Binding
1. The component is initialized, injecting `EditorService` and setting up local references to `SHADOW_SECTIONS` and `DRAWING_SECTIONS`.
2. The `renderer` `@Input` property is set, which triggers the creation of a `RendererTarget` instance using the provided `MeshRendererBehaviour`.
3. The `target` property is populated with this `RendererTarget`.

### Mesh URI Application
1. A call to `onMesh(uri: string)` is made when a mesh URI needs to be applied.
2. Inside `onMesh`, `this.renderer.useMeshUri(uri)` is called.
3. If successful, `this.editor.onSceneUpdated.emit(this.editor.scene)` is triggered to notify the editor of the change.
4. If an error occurs during `useMeshUri`, the error is logged to the console.

## Changing it
### Adding support for a new renderer behaviour
1. Update the static `shows(behaviour: EntityBehaviour)` method to check for the new behaviour's constructor.
2. If the new behaviour requires specific settings, update the imports and the template structure to include relevant sections from `SettingSections`.
3. If the new behaviour has unique rendering logic, implement a new getter or method within `RendererInspector` to handle its specific state.

## Contracts & pitfalls
- The `renderer` `@Input` must be provided and must be an instance of `MeshRendererBehaviour` or `SkinnedMeshRendererBehaviour` for the component to function correctly.
- The `target` property relies on the successful instantiation of `RendererTarget` upon receiving the `renderer` input.
- The `onMesh` method assumes that calling `useMeshUri` on the renderer will correctly update the scene state, which then triggers an emission on `EditorService`.
- The `picksMesh` getter relies on checking the constructor against `MeshRendererBehaviour` specifically.

## Configuration
No configuration.
