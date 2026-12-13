# HeightmapTerrainDialog (`src/editor/components/heightmap-terrain-dialog/heightmap-terrain-dialog.ts`)

This component manages the user interface for configuring and previewing terrain generated from a heightmap file, handling file loading, option adjustments, and visualization.

## Look here to
- How do I trigger the heightmap file selection process?
- Where is the logic to preview the terrain chunks based on user options?
- How can I modify the default heightmap options like `minHeight` or `smooth`?
- What controls the final terrain generation request to the dialog service?
- How is the canvas preview dynamically sized based on chunk dimensions?

## Not here
- The core logic for calculating terrain chunks from raw map data: found in [editor/scene/terrain-factory.md].
- The service responsible for communicating the final terrain configuration: [editor/services/terrain-dialog.service.md].
- Internationalization keys and scoping: [i18n/i18n.md].

## How it works
### Initialization and Data Binding
1. The component initializes by observing `this.dialog.heightmapRequest()` via an `effect`. If a request exists, it clears errors and sets the component's `loaded` and `options` signals from the request data.
2. A second `effect` observes changes in `this.canvas()`, `this.loaded()`, and `this.plan()` to trigger the `this.draw()` method, ensuring the preview updates when data or configuration changes.

### File Selection and Loading
1. Calling `chooseFile()` initiates the asynchronous process by calling `pickHeightmapFile()`.
2. If a file is selected, `this.busy` is set to true.
3. `loadHeightmapFile(file)` is called to load the data.
4. Upon successful loading, `this.setLoaded(loaded)` is called, which creates and populates an internal canvas (`this.picture`) using `heightmapToRgba`.
5. `this.options` are updated, potentially adjusting `width` based on the loaded map dimensions.
6. If an error occurs during loading, `this.error` is set.

### Preview Drawing
1. `this.draw()` is executed when dependencies change. It first checks for the presence of the canvas, loaded data, and the calculated plan (`this.plan()`).
2. It calculates the aspect ratio based on `plan.chunksZ` and `plan.chunksX`.
3. It sets the CSS dimensions of the canvas based on the calculated aspect ratio, while setting the actual canvas resolution using `window.devicePixelRatio` for high DPI support.
4. It draws the loaded heightmap image (`this.picture`) onto the canvas.
5. It then iterates through `plan.chunksX` and `plan.chunksZ` to draw vertical and horizontal lines representing the chunk boundaries using `ctx.stroke()`.

### Finalizing Terrain Creation
1. Calling `create()` checks if data is loaded and not busy. If so, it calls `this.dialog.respondHeightmap` with the loaded data and current options.
2. Calling `cancel()` calls `this.dialog.respondHeightmap(null)` to dismiss the dialog without generating terrain.

## Changing it
### Adjusting Preview Size Behavior
1. Modify the `PREVIEW` constant in this file to change the base pixel size for the preview.
2. If the scaling logic needs to change, modify the aspect ratio calculation within `this.draw()`.

### Changing File Loading Defaults
1. Modify the logic inside `chooseFile()` to alter how `this.options` are initialized after a successful load (e.g., changing the default `smooth` value based on `loaded.bits`).

### Modifying Terrain Generation Parameters
1. Change the default values for `width`, `minHeight`, or `maxHeight` in the initial `options` signal definition.
2. If the input validation for `setNumber` needs adjustment, modify the `Math.max(16, v)` check.

## Contracts & pitfalls
- The `this.picture` canvas must be populated via `setLoaded` before `this.draw` can render anything meaningful.
- The `this.plan()` computed property relies on `this.loaded()` being non-null; if `planHeightmapTerrain` fails or returns null, `this.depth` will be 0.
- The `this.draw` function assumes `window.devicePixelRatio` exists or defaults to 1; if this is not guaranteed in the target environment, the canvas scaling might be incorrect.
- The `this.dialog.respondHeightmap` method expects a specific structure for both the success and cancellation payloads.

## Configuration
No configuration.
