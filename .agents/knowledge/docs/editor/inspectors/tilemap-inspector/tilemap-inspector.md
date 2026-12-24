# TilemapInspector (`editor/inspectors/tilemap-inspector/tilemap-inspector.ts`)

This component manages the UI and logic for inspecting and editing a `TilemapBehaviour`, allowing users to select tilesets, choose tiles, and paint/erase on the map grid.

## Look here to
- How do I change the tile painting behavior when the user switches to a different `TilemapBehaviour`?
- Where is the logic to clear all tiles on a `TilemapBehaviour` grid?
- How can I modify the painting process to interact with other tools like terrain or shape editing?
- What controls the visual representation of a tile based on its index and tileset?
- How is the history recorded when a tilemap is modified via this inspector?

## Not here
- The definition of `TilemapBehaviour` itself: defined in `omega-game-engine`.
- The structure of the tile palette: defined in `./tile-palette`.
- The mechanism for loading assets: handled by `EditorResourceLoader` ([editor/assets/editor-resource-loader.service.md]).
- The overall editor state management: managed by `EditorService` ([editor/core/editor.service.md]).

## How it works
### Initializing and Linking
1. The component receives a `TilemapBehaviour` instance via the `tilemap` `@Input`.
2. Upon receiving `tilemap`, it initializes a `TilemapTarget` instance using the input behaviour.
3. If a `target` already exists and its behaviour differs from the new `tilemap`, `stopPainting()` is called before updating the target.

### Painting and Erasing Flow
1. The user selects a tile index via `pick(index)`, setting `this.tile` and ensuring `this.erase` is false, then calls `startPainting()`.
2. `startPainting()` first stops any active terrain or shape editing tools via `editor.terrainTool.next(null)` and `editor.shapeEdit.next(null)`.
3. It then signals the paint operation by calling `editor.tilePaint.next({...})`, passing the map, selected tile, erase state, and a callback for history recording.
4. If the user toggles painting via `togglePainting()`, `stopPainting()` is called, which sends `null` to `editor.tilePaint.next()`.
5. If the user toggles erase via `toggleErase()`, `this.erase` is flipped, and if painting is active, `startPainting()` is called again to apply the change.

### Clearing the Map
1. `clear()` is called to initiate clearing.
2. It saves the current grid state (`before`).
3. It sets all tiles in `this.map.grid.tiles` to -1.
4. It calls `this.map.refresh()`.
5. It records the transition using `record(before, [...this.map.grid.tiles], ...)`.

### Recording History
1. `record(before, after, label)` is called when a change occurs.
2. It retrieves the map's parent UUID. If none exists, it returns.
3. It defines a `set` function that updates the map's grid tiles to the provided array, refreshes the map, and emits `editor.onSceneUpdated`.
4. It records the history entry using `this.history.record({ label, undo: () => set(before), redo: () => set(after) })`.
5. It emits `editor.onSceneUpdated` after recording.

## Changing it
### Modifying the Tile Selection Mechanism
1. Update the logic within `pick(index)` to handle different input sources for tile selection, potentially bypassing `this.tile = index`.
2. If the selection mechanism changes, ensure `startPainting()` is still called correctly to activate the paint tool.
3. Verify that `this.erase = false` is set correctly when a tile is picked.

### Changing how painting is stopped
1. Modify `stopPainting()` to include logic for cleaning up other editor states besides just setting `editor.tilePaint.next(null)` if necessary.
2. If the stopping condition needs to be more complex than checking `this.painting`, update the logic in `togglePainting()`.

## Contracts & pitfalls
- The `tilemap` input must be provided (`required: true`).
- The component relies on `this.map.parent?.uuid` existing to record history; if it is null, no history is recorded.
- `record()` assumes that if the map is found via `scene?.getEntitieByUuid(uuid)`, its grid length matches the provided tile arrays.
- The component assumes that `editor.terrainTool.value` and `editor.shapeEdit.value` are observable streams that can be manipulated via `.next(null)` to deactivate them.

## Configuration
No configuration.
