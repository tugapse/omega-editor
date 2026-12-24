# TilePaintTool (`src/editor/sprites/tile-paint-tool.ts`)

This file implements the `TilePaintTool`, which manages the logic for painting or erasing tiles on a tilemap within the Scene view using mouse input.

## Look here to
- How to change the tile painted or erased when the mouse is pressed down.
- Where to modify the drawing style (outline color/width) for the grid or the active cell.
- How to handle the end of a painting stroke (e.g., on mouse release or state change).
- What conditions cause the tool to stop claiming mouse input.

## Not here
- The definition of the `TilePaintState` object used to hold painting data ([./tile-paint-state.md]).
- The core logic for raycasting from screen coordinates to world space ([@editor/viewport/scene-editor/raycast.ts](/editor/viewport/scene-editor/raycast.md)).
- The definition of the `TerrainOverlay` used for drawing visuals ([@editor/terrain/tools/terrain-overlay.ts](/editor/terrain/tools/terrain-overlay.md)).

## How it works
### Tool Update Cycle
1. The `updateEditor()` method is called, first checking if `this.editor.tilePaint.value` (`s`) or its tilemap parent scene exists; if not, it cleans up and exits.
2. `this.mouseClaimed` is set to true, and the tilemap's transform matrices are updated.
3. Raycasting is performed using `Raycast.screenPointToRayOrigin` and `Raycast.screenPointToRay` against the tilemap's model matrix to find a local hit point (`local`).
4. The cell coordinates (`cell`) are derived from the local hit point.
5. Input state is checked: `down` is true if the left mouse button is held and Alt is not pressed; `pressed` is true if `down` is true and `this.wasDown` was false.
6. If `pressed`, the current tile state (`this.before`) is saved, and `this.last` is reset.
7. If `down` and `this.before` and `cell` exist, the tile to apply (`s.erase` or `s.tile`) is determined, and tiles along the line segment between `this.last` and `cell` are modified on the tilemap using `tilemap.setTile(x, y, tile)`. `this.last` is updated to `cell`.
8. If `!down` and `this.before` exist, `endStroke(s)` is called.
9. Finally, `this.draw(s, cell)` is called to render the grid and the active cell highlight.

### Ending a Stroke
1. `endStroke(s)` is called when the mouse button is released or the state changes.
2. It compares the saved state (`before`) with the current tilemap state (`after`).
3. If any tiles differ, `s.record(before, after)` is called to log the change.
4. `this.before` and `this.last` are cleared.

## Changing it
### Changing the Tile to Paint/Erase
1. Modify the logic within `updateEditor()` where `const tile = s.erase || Keybord.keyDown['shift'] ? -1 : s.tile;` is executed to change the default tile or the condition for erasing.
2. If changing the default tile, ensure the new tile ID is valid for the tilemap structure.

### Modifying Stroke Behavior (Line vs. Single Cell)
1. Adjust the condition `this.last ? TileCells.line(this.last, cell) : [cell]` in `updateEditor()` if you want to change how multiple cells are affected during a drag stroke.

## Contracts & pitfalls
- The tool relies on `s.tilemap.parent?.scene` existing for operation; if it is null, the tool cleans up and stops.
- The stroke recording (`s.record`) only happens if `before.some((t, i) => t !== after[i])` is true; changes that result in no net change are not recorded.
- The drawing logic assumes `this.overlay.project(p)` returns a valid coordinate array or `null` if projection fails.
- The tool relies on `Keybord.keyDown['shift']` being correctly set to determine the erase action.

## Configuration
No configuration.
