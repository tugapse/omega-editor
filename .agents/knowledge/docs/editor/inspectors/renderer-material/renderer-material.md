# RendererMaterial (`src/editor/inspectors/renderer-material/renderer-material.ts`)

This component is responsible for rendering the inspector view for a mesh's material, displaying asset bars, material settings, and shader graph details based on the provided `MeshRendererBehaviour`.

## Look here to
- How do I display the material settings for a mesh renderer?
- Where is the logic to determine if a material is a known engine material?
- How can I check if the material graph needs to read the scene for transparency?
- What component is responsible for showing the asset bar within the material inspector?

## Not here
- The definition of `MeshRendererBehaviour` or `GraphMaterial`: These are types from `omega-game-engine`.
- The logic for displaying shader settings: Handled by `ShaderInspector` ([../shader-inspector/shader-inspector.md]).
- The implementation of asset bar functionality: Handled by `MaterialAssetBar` ([../materials/asset-bar/material-asset-bar.md]).

## How it works
### Component Initialization and Rendering
1. The `RendererMaterial` component initializes, using `scoped('editor.inspectors.renderer_material')` for localization (`tr`).
2. It receives the `MeshRendererBehaviour` via the required `@Input` property `renderer`.
3. The component renders its template (`./renderer-material.html`) which incorporates `MaterialAssetBar`, `MaterialInspector`, `MaterialSettings`, and `ShaderInspector`.

### Determining Material Type
1. The `hasKnownMaterial` getter checks if `this.renderer.shader` exists and if `MaterialSettings.shows(shader)` returns true to determine if the material is a known engine material.
2. The `graphMaterial` getter checks if `this.renderer.shader?.material` is an instance of `GraphMaterial` and returns it, otherwise it returns `null`.
3. The `graphNeedsTransparent` getter checks if `this.graphMaterial?.graph?.readsScene` is true AND if `this.renderer.renderLayer` is not `RenderLayer.TRANSPARENT`.

## Changing it
### Modifying the Material Inspector Display
1. Update the `imports` array in the `@Component` decorator if a new inspector component needs to be shown alongside the material view.
2. Adjust the logic within `hasKnownMaterial` if the criteria for a "known material" needs to change, potentially requiring changes in `MaterialSettings`.
3. Modify the `graphNeedsTransparent` getter if the condition for scene reading in transparent objects changes, potentially affecting how `RenderLayer` is used.

## Contracts & pitfalls
- The `renderer` input must always be provided (`required: true`).
- The `shownAbove` array dictates which material settings are shown here versus elsewhere; modifying this list affects the visibility contract with other inspectors.
- `hasKnownMaterial` relies on `MaterialSettings.shows(shader)` correctly identifying engine materials.
- `graphNeedsTransparent` relies on the state of `this.graphMaterial` and `this.renderer.renderLayer` being accurate.

## Configuration
No configuration.
