# TerrainReliefGenerator (`src/editor/inspectors/terrain-inspector/components/relief-generator/terrain-relief-generator.ts`)

This component manages the user interface and logic for generating and previewing terrain relief based on user-defined parameters like presets, seeds, and field values.

## Look here to
- How do I adjust the parameters used when calling `generateRelief`?
- Where is the logic to update the terrain relief state when a slider value changes?
- How can I trigger a preview update when the underlying terrain state changes?
- What is the process for applying a predefined relief preset to the current state?
- How is the preview canvas updated and displayed based on the current relief settings?

## Not here
- The definition of relief presets and groups: found in [editor/scene/terrain-generator.md](/editor/scene/terrain-generator.md).
- The implementation of the `RangeFillDirective`: found in [editor/directives/range-fill.directive.md](/editor/directives/range-fill.directive.md).
- The core state management for terrain inspection: found in [../../terrain-inspector.state.ts](/src/editor/inspectors/terrain-inspector/terrain-inspector.state.ts).

## How it works
### Initialization and State Subscription
1. The component initializes by subscribing to `state.previewChanged$` in `ngOnInit`.
2. Upon receiving a preview change notification, `schedulePreview` is called, which uses `requestAnimationFrame` to call `drawPreview`.
3. The `previewCanvas` setter is used to capture the canvas element and immediately calls `drawPreview` if the element exists.

### Preview Drawing Flow
1. `drawPreview` checks for the existence of the grid count and the canvas element.
2. It calculates the `area` using `gridArea(this.state.terrain.grid)`.
3. It retrieves `biomeOverrides` from the grid.
4. It calls `reliefPreview(this.state.relief, area, this.previewEl.width, this.state.biomes, overrides)` to generate the preview image data.
5. The resulting image data is drawn onto the canvas context, and `this.previewRange` is updated using `tr`.
6. `cdr.detectChanges()` is called to update the view.

### Terrain Generation Flow
1. The `generate` method begins by calling `terrain.beginStroke('heights')` and saving the history for all chunks.
2. `generateRelief(terrain.grid, this.state.reliefOptions())` is called to compute the relief.
3. If erosion data exists (`er?.afterGenerate`), `er.apply` is called.
4. `terrain.endStroke()` concludes the stroke, and `terrain.relief` is updated with the current options.
5. `state.notifyHistoryChanged()` is called to signal downstream changes.

## Changing it
### Modifying Relief Generation Parameters
1. Locate the `generate()` method.
2. Modify the call to `generateRelief(terrain.grid, this.state.reliefOptions())` to pass different parameters or logic.
3. Ensure that `this.state.reliefOptions()` returns the expected structure for `generateRelief`.

### Implementing a Custom Preview Update Trigger
1. Modify the subscription logic in `ngOnInit` to listen to a different state observable, or change the condition under which `schedulePreview` is called.
2. If changing the trigger, ensure `ngOnDestroy` correctly unsubscribes from the new source.

## Contracts & pitfalls
- Input values from UI elements (e.g., in `setRelief` and `setSeed`) must be finite numbers; non-finite values are ignored.
- `generate()` relies on `terrain.beginStroke('heights')` and `terrain.endStroke()` being correctly paired to maintain terrain history integrity.
- The preview relies on `gridArea` and `reliefPreview` correctly handling the dimensions provided by `this.previewEl.width` and `this.state.biomes`.
- `revertRelief()` assumes `this.state.terrain.relief` contains the necessary data to reconstruct the previous state.

## Configuration
No configuration.
