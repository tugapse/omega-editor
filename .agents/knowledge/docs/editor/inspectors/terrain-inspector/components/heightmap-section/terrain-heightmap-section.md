# TerrainHeightmapSection (`src/editor/inspectors/terrain-inspector/components/heightmap-section/terrain-heightmap-section.ts`)

This component manages the UI and logic for importing, applying, and exporting heightmap data within the Terrain Inspector's Sculpt tab.

## Look here to
- How to load a heightmap file from user input into the state.
- Where to modify the heightmap options like `width`, `minHeight`, or `maxHeight`.
- How to trigger the terrain rebuild using the loaded heightmap data.
- Where to find the logic for applying the heightmap as a stroke onto existing terrain.
- How to export the current terrain heightmap as a PNG or raw R16 file.

## Not here
- The definition of the heightmap data structure itself: found in `editor/scene/terrain-factory.ts`.
- The implementation of the confirmation dialog: handled by `app/services/confirmation.service.md`.
- The core terrain manipulation functions like `rebuildTerrain`: located in `editor/scene/terrain-factory.ts`.

## How it works
### Loading a Heightmap File
1. The user triggers `loadHeightmap(e)` via an input event.
2. If a file is present, `loadHeightmapFile(file)` is called to asynchronously load the data into `this.state.heightmap`.
3. If successful, `this.state.hmOptions` is initialized using `defaultHeightmapOptions(this.state.heightmap)`.
4. If an error occurs, `this.state.heightmap` is cleared, and an error message is set in `this.state.hmError`.
5. `this.cdr.detectChanges()` is called to update the view.

### Creating Terrain from Heightmap
1. The user calls `createFromHeightmap()`.
2. It first checks if `this.state.heightmap` is loaded.
3. A confirmation dialog is presented via `this.confirmation.confirm()`.
4. If confirmed, `rebuildTerrain` is called using `heightmapGrid(loaded, options)` to generate the new terrain structure.
5. `heightmapSources.set` registers the loaded data with the terrain, and `this.state.notifySceneUpdated()` is called.

### Applying Heightmap as a Stroke
1. The user calls `applyHeightmap()`.
2. It checks for a loaded heightmap.
3. The terrain stroke is started (`terrain.beginStroke('heights')`).
4. All existing history states for the terrain grid are saved (`terrain.history.save(c)`).
5. `importHeightmap` is called, using `smoothHeightmap(loaded.map)` if `this.state.hmOptions.smooth` is true, otherwise using the raw map.
6. The stroke is ended (`terrain.endStroke()`).

### Exporting PNG
1. `exportPng()` calls `exportHeightmap(this.state.terrain.grid)` to get the map data.
2. If data exists, a canvas element is created.
3. `heightmapToRgba(map)` converts the data, and `putImageData` draws it onto the canvas.
4. `c.toBlob` triggers the download using `downloadBlob`.

## Changing it
### Changing Heightmap Import Behavior
1. Modify the logic inside `loadHeightmap(e)` to handle different file types or validation before calling `loadHeightmapFile`.
2. Update `defaultHeightmapOptions` in `editor/scene/terrain-factory.ts` if the structure of the loaded heightmap changes.

### Modifying Terrain Creation Logic
1. Adjust the parameters passed to `rebuildTerrain` within `createFromHeightmap()` if the terrain factory requires new inputs.
2. Ensure `heightmapGrid` in `editor/scene/terrain-factory.ts` correctly handles the new options derived from `this.state.hmOptions`.

## Contracts & pitfalls
- The component relies on `this.state.heightmap` being a valid object returned by `loadHeightmapFile` before any application or export methods are called.
- `createFromHeightmap()` relies on the user confirming the dialog before proceeding with terrain modification.
- `applyHeightmap()` saves the entire history of the terrain grid before applying the heightmap stroke; this is a one-undo-step operation.
- Export functions assume `this.state.terrain.grid` is populated and valid.

## Configuration
No configuration.
