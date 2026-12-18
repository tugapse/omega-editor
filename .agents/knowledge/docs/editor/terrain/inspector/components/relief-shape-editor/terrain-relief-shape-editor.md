# TerrainReliefShapeEditor (`src/editor/terrain/inspector/components/relief-shape-editor/terrain-relief-shape-editor.ts`)

This component manages the UI controls for editing the parameters of a selected shape within a terrain relief recipe layer.

## Look here to
- How to change the height limits ("from" or "to") for a shape defined as "whole".
- Where to adjust the brush radius or strength for a "painted" shape.
- How to modify the shape's edge selection (e.g., "near", "far") for the current recipe layer.
- Where to find the logic for removing the last point from a "path" shape.
- How to update the shape's seed value for procedural generation.

## Not here
- The definition of the shape fields themselves: defined in `./shape-fields`.
- The overall state management of the terrain inspector: handled by `TerrainInspectorStateService` ([../../terrain-inspector.state.md](/src/editor/terrain/inspector/components/relief-shape-editor/../../terrain-inspector.state.md)).
- The core logic for terrain heightmap calculation: referenced via `Heightmaps` from `omega-game-engine`.
- The definition of `LayerShape` and `TerrainEdge`: found in ([@editor/terrain/relief/layers/layer-types.ts](/src/editor/terrain/relief/layers/layer-types.md)).

## How it works
### Initializing Shape Parameters
1. The component initializes by accessing the `selectedShape` from the `recipe` (`ReliefRecipeState`).
2. It determines the relevant `ShapeField` array based on the shape's `kind` using `SHAPE_FIELDS`.
3. It calculates the terrain dimensions (`size`) by querying the area of the terrain grid from `TerrainInspectorStateService`.

### Updating Shape Values via Sliders/Inputs
1. When a generic shape field is updated via `set(f: ShapeField, e: Event)`, the input value is parsed, and `recipe.updateShape` is called to modify the specific field key in `LayerShape`.
2. When setting height limits (`setHeight`), the input text is parsed to a number, and `changeHeights` updates the `heights` property of the shape using `HeightBands.with`.
3. When setting brush parameters (`setBrush` or `setBrushEdge`), the input value is parsed, and `state.setMaskBrushValue` is called on `TerrainInspectorStateService` to update the mask brush values.

### Modifying Shape Structure
1. To remove the last point (`removeLastPoint`), the component checks if the shape `kind` is "path" and if it has more than two points before slicing the points array and updating the recipe.
2. To clear painted data (`clearPainted`), it checks if the shape `kind` is "painted" and updates the painted blob using the shape's size.

## Changing it
### Changing the logic for "path" shape point removal
1. Locate `removeLastPoint()`.
2. Modify the condition `s.points.length > 2` if the minimum number of points required changes.
3. Ensure that `LayerShape` definition in ([@editor/terrain/relief/layers/layer-types.ts](/src/editor/terrain/relief/layers/layer-types.md)) supports the expected point structure.

### Modifying how brush strength is calculated
1. Locate `setBrush()`.
2. Adjust the strength calculation: `key === "strength" ? v / 100 : Math.round(v)` to implement a new scaling factor.
3. Verify that the corresponding setter in `TerrainInspectorStateService` ([../../terrain-inspector.state.md](/src/editor/terrain/inspector/components/relief-shape-editor/../../terrain-inspector.state.md)) accepts the new value range.

## Contracts & pitfalls
- The component assumes `this.recipe.selectedShape` is not null when accessing `shape` via the getter.
- `set(f: ShapeField, e: Event)` relies on the input element having a finite numeric value; non-finite inputs are ignored.
- `setBrushEdge` enforces a maximum hardness of 0.95 via `Math.min(1 - v / 100, 0.95)`.
- The `size` calculation depends on `TerrainInspectorStateService.terrain.grid` being valid and having an area calculable by `Heightmaps.areaOf`.

## Configuration
No configuration.
