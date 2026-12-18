# HeightmapTerrainDialog (`editor/terrain/heightmap/heightmap-terrain-dialog/heightmap-terrain-dialog.ts`)

This component manages the user interface for configuring and previewing a terrain based on loaded heightmap data, handling file selection, option adjustments, and final terrain plan generation.

## Look here to
- How to change the default values for `width`, `minHeight`, or `maxHeight` in the terrain options.
- Where to modify the logic for calculating the terrain preview size (`PREVIEW` constant).
- How to intercept the heightmap request lifecycle managed by `TerrainDialogService`.
- Where to adjust the chunk limits (`MAX_HEIGHTMAP_CHUNKS`) for terrain generation.
- How to alter the visual representation of the heightmap preview drawing logic.

## Not here
- The core logic for calculating the terrain plan from raw map data: this is in [editor/terrain/heightmap/heightmap-terrain.md](/editor/terrain/heightmap/heightmap-terrain.md).
- The service responsible for picking and loading heightmap files: this is in [editor/terrain/heightmap/heightmap-file.service.md](/editor/terrain/heightmap/heightmap-file.service.md).
- The mechanism for responding to the dialog service upon completion: this is in [editor/terrain/creation/terrain-dialog.service.md](/editor/terrain/creation/terrain-dialog.service.md).

## How it works
### Initialization and State Reaction
1. The component initializes, setting up reactive signals for `loaded`, `options`, `error`, and `busy`.
2. An `effect` monitors `this.dialog.heightmapRequest()`: if a request object appears, it clears errors, sets the loaded state, and copies the request's options into `this.options`.
3. A second `effect` monitors changes to `this.loaded()` and `this.plan()`: when either changes, it calls `this.draw()` to update the canvas preview.

### File Selection and Loading Flow
1. User calls `chooseFile()`.
2. `this.files.pick()` is called to prompt the user for a file. If no file is selected, the flow exits.
3. `this.busy` is set to true.
4. `this.files.load(file)` is called to asynchronously load the data.
5. On success, `this.setLoaded(loaded)` is called, which creates the canvas image representation. The component options are updated, potentially setting `width` based on the loaded map's pixel width.
6. On failure, an error is logged and set via `this.error.set()`.
7. `this.busy` is set to false in the `finally` block.

### Terrain Plan Calculation and Preview Drawing
1. The `plan` computed property executes, calling `HeightmapTerrain.plan(l.map, this.options())` if `loaded` data exists.
2. The `depth` computed property uses the result of `this.plan()` to calculate the total depth.
3. The `draw` method executes when dependencies change: it checks for the canvas element, loaded data, and plan. It calculates the aspect ratio based on `plan.chunksZ` and `plan.chunksX` to size the canvas, draws the base image (`this.picture`), and then iterates over chunk boundaries to draw grid lines using `ctx.stroke()`.

### User Interaction Flow
1. User calls `setNumber()` to update a specific option (`width`, `minHeight`, or `maxHeight`) based on input events, ensuring width is at least 16.
2. User calls `toggleSmooth()` to flip the `smooth` option.
3. User presses 'Enter' (via `@HostListener`) to call `create()`, which calls `this.dialog.respondHeightmap()` with the current state.
4. User presses 'Escape' (via `@HostListener`) to call `cancel()`, which calls `this.dialog.respondHeightmap(null)`.

## Changing it
### Adjusting Terrain Options Defaults
1. Modify the initial value object passed to `readonly options = signal<HeightmapTerrainOptions>({...})` to change defaults for `width`, `minHeight`, or `maxHeight`.
2. If the width validation needs changing, update the logic inside `setNumber()`: `Math.max(16, v)`.

### Modifying File Loading Behavior
1. To change how the component reacts to a file load, modify the `chooseFile()` method.
2. To change the default `width` calculation upon successful load, adjust the line: `this.options.set({ ...keep, width: Math.max(loaded.map.width - 1, 16), smooth: loaded.bits === 8 });`.

### Changing Preview Rendering Logic
1. To alter how the grid lines are drawn, modify the `draw()` method.
2. To change the line color or thickness, adjust `ctx.strokeStyle` and `ctx.lineWidth` within `draw()`.

## Contracts & pitfalls
- The `options` signal must be correctly synchronized with the state provided by `TerrainDialogService` when a new request starts, as handled by the initial `effect`.
- The `draw` method relies on `this.picture` being set via `setLoaded()` before it can render anything; if `setLoaded` is bypassed, the preview will be blank.
- `setNumber` enforces a minimum width of 16; inputs below this will be clamped.
- The `create()` method will silently fail to respond if `this.busy()` is true, meaning a user action during loading will not finalize the terrain.

## Configuration
No configuration.
