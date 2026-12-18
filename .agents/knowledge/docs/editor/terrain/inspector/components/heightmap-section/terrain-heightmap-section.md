# TerrainHeightmapSection (`editor/terrain/inspector/components/heightmap-section/terrain-heightmap-section.ts`)

This component manages the user interface and logic for importing heightmap files and applying/exporting heightmap data within the Terrain Inspector's Sculpt tab.

## Look here to
- How do I load a heightmap file selected via an input element?
- Where is the logic to create a new terrain instance from a loaded heightmap?
- How can I apply the loaded heightmap to the existing terrain using a stroke operation?
- Which options control the heightmap calculation (e.g., smoothing, width)?
- How do I trigger the export of the heightmap as PNG or raw R16 data?

## Not here
- The definition of heightmap terrain planning: handled by [editor/terrain/heightmap/heightmap-terrain.md](/editor/terrain/heightmap/heightmap-terrain.md).
- The underlying file reading mechanism: handled by [editor/terrain/heightmap/heightmap-file.service.md](/editor/terrain/heightmap/heightmap-file.service.md).
- The core terrain object manipulation: handled by [editor/terrain/creation/terrain-factory.ts](/editor/terrain/creation/terrain-factory.ts).
- Confirmation dialog display logic: handled by [app/services/confirmation.service.md](/app/services/confirmation.service.md).

## How it works
### Loading a heightmap file
1. The user triggers `loadHeightmap(e)` by selecting a file.
2. `HeightmapFileService.load(file)` is called to asynchronously read the file, updating `this.state.heightmap`.
3. If successful, `HeightmapTerrain.defaults(this.state.heightmap)` sets initial `this.state.hmOptions`.
4. If an error occurs, `this.state.heightmap` is cleared and an error message is set.
5. `this.cdr.detectChanges()` is called to update the view.

### Creating terrain from heightmap
1. `createFromHeightmap()` is called, which first checks if `this.state.heightmap` exists.
2. `ConfirmationService.confirm()` prompts the user for confirmation.
3. If confirmed, `TerrainFactory.rebuild()` is called using `HeightmapTerrain.grid(loaded, options)` to generate the new terrain.
4. `heightmapSources.set()` registers the new terrain source, and `this.state.notifySceneUpdated()` triggers a scene update.

### Applying heightmap stroke
1. `applyHeightmap()` is called, checking for loaded heightmap data.
2. The terrain stroke is initiated: `terrain.beginStroke('heights')`.
3. All existing history for the grid is saved using `terrain.history.save(c)`.
4. `Heightmaps.toTerrain()` applies the heightmap data (potentially smoothed) to the grid.
5. The stroke is finalized with `terrain.endStroke()`.

### Exporting PNG
1. `exportPng()` calls `Heightmaps.fromTerrain(this.state.terrain.grid)` to get the map object.
2. A canvas element is created, and `Heightmaps.toRgba(map)` is used to populate its image data.
3. `this.downloads.save()` saves the resulting blob as 'terrain.png'.

### Exporting Raw R16
1. `exportRaw()` calls `Heightmaps.fromTerrain(this.state.terrain.grid)` to get the map object.
2. `Heightmaps.toRaw(map)` generates the raw data, which is saved via `this.downloads.save()` with an R16 extension.

## Changing it
### Adjusting heightmap loading behavior
1. Modify the logic inside `loadHeightmap(e)` to handle specific file types or validation before calling `this.files.load(file)`.
2. If validation logic is added, ensure `this.state.hmError` is correctly set or cleared upon success/failure.

### Changing terrain rebuild parameters
1. Modify `createFromHeightmap()` to alter the options passed to `TerrainFactory.rebuild()`.
2. Ensure that if `TerrainFactory.rebuild()` is changed, the corresponding logic in [editor/terrain/creation/terrain-factory.ts](/editor/terrain/creation/terrain-factory.ts) is updated to handle the new parameters.

## Contracts & pitfalls
- The component relies on `this.state.heightmap` being non-null/defined before calling `createFromHeightmap()` or `applyHeightmap()`.
- `applyHeightmap()` assumes `this.state.terrain` has a valid `grid` object to operate on.
- `exportPng()` requires `Heightmaps.fromTerrain()` to return a non-null map object.
- `setHm()` assumes the input event target is an HTMLInputElement and the value can be parsed as a Number.

## Configuration
No configuration.
