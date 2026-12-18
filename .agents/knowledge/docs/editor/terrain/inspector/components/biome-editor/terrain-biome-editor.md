# TerrainBiomeEditor (`src/editor/terrain/inspector/components/biome-editor/terrain-biome-editor.ts`)

This component manages the user interface and logic for configuring terrain biomes within the relief generator inspector, handling state updates and preview rendering.

## Look here to
- How do I trigger a preview redraw after changing a biome field value?
- Where is the logic to add or remove a biome from the configuration?
- How should I modify the biome summary string calculation?
- What controls the visibility of the biome configuration panel?
- How are layer toggles managed for individual biomes?

## Not here
- The definition of `TerrainBiome` or `Biomes` structure: defined in `omega-game-engine`.
- The implementation details of the relief rendering: handled by `ReliefPreviewRenderer` ([editor/terrain/relief/relief-preview-renderer.ts](/editor/terrain/relief/relief-preview-renderer.md)).
- The core state management service: `TerrainInspectorStateService` ([../../terrain-inspector.state](/../../terrain-inspector.state.md)).
- The specific UI controls used: `ChipToggleList` ([editor/inspectors/controls/chip-toggle-list/chip-toggle-list.md](/editor/inspectors/controls/chip-toggle-list/chip-toggle-list.md)).

## How it works
### Initialization and State Subscription
1. The component initializes by subscribing to `state.previewChanged$` in `ngOnInit`.
2. Upon receiving a state change notification, `schedulePreview()` is called to queue a redraw.
3. The component monitors its canvas element references (`biomeBarCanvas`, `biomeMapCanvas`) via `@ViewChild`. When a canvas is available, `schedulePreview()` is called.

### Preview Rendering Flow
1. `schedulePreview()` cancels any pending frame and schedules `drawPreview()` using `requestAnimationFrame`.
2. `drawPreview()` checks for valid `state.biomes` and `state.terrain.grid.count`.
3. It calculates the area using `Heightmaps.areaOf(this.state.terrain.grid)`.
4. It retrieves biome overrides via `this.state.terrain.grid.biomeOverrides()`.
5. If `biomeMapEl` exists, `ReliefPreviewRenderer.relief` is called to generate the map image data, which is then drawn onto the canvas.
6. If `biomeBarEl` exists, `ReliefPreviewRenderer.biomeBar` is called to generate the bar image data, which is then drawn onto the canvas.
7. Finally, `this.cdr.detectChanges()` is called to update the view.

### Modifying Biome Properties
1. To set a numeric field (like 'upTo', 'trees', or 'grass'), `setBiomeNumber(k, key, e)` parses the input value, divides it by 100, and calls `editBiome(k, { [key]: v })`.
2. `editBiome(k, change)` updates the state by calling `BiomeEditor.update(this.state.biomes, k, change)` and then calls `state.requestPreview()`.
3. To change a field via a general input event, `setBiomeField(f, e)` parses the input, clones the current biomes state, updates the specific field `f.key`, and calls `state.requestPreview()`.

## Changing it
### Adding a New Biome Type/Field
1. Update the definition of available fields in `BIOME_FIELDS` (referenced from `editor/terrain/relief/biome-editor.ts`).
2. Ensure the new field is handled correctly by `BiomeEditor.update` and `BiomeEditor.add` logic (in `editor/terrain/relief/biome-editor.ts`).
3. Update the template (`terrain-biome-editor.html`) to render the new field control, using `BiomeField` structure.

### Changing Preview Rendering Logic
1. Modify the drawing logic within `drawPreview()` in this file.
2. If the rendering requires new data, ensure `TerrainInspectorStateService` is updated to provide it, potentially triggering a state change that this component subscribes to.
3. If the rendering relies on specific biome data, verify that `ReliefPreviewRenderer` ([editor/terrain/relief/relief-preview-renderer.ts](/editor/terrain/relief/relief-preview-renderer.md)) is correctly receiving the necessary `this.state.biomes` structure.

## Contracts & pitfalls
- The component relies heavily on `TerrainInspectorStateService` to hold the authoritative state for `biomes`, `openBiomes`, and `layers`.
- Changes to `state.biomes` must trigger `state.requestPreview()` to ensure the visual representation updates.
- `setBiomeField` assumes the input element value can be parsed into a finite number; invalid inputs are silently ignored.
- `biomeFrom(k)` relies on the previous biome's `upTo` value; if the preceding biome is missing or invalid, it defaults to 0.
- `removeBiome` correctly adjusts indices for subsequent biomes in `openBiomes` and handles `biomeBrush` state if present.

## Configuration
No configuration.
