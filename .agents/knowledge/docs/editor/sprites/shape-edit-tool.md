# ShapeEditTool (`src/editor/sprites/shape-edit-tool.ts`)

This class manages the interactive editing of a sprite shape's vertices within the Scene view, handling point dragging, point addition, and point removal based on mouse and keyboard input.

## Look here to
- How to implement point dragging on a shape using `ShapeEditTool`?
- Where to find the logic for adding a new vertex when the mouse hovers over a side?
- How to trigger an undo step after modifying a shape's points?
- What controls the visual feedback (gizmos/pickers) during shape editing?

## Not here
- The core logic for shape point manipulation (add/remove/round): handled by `ShapeHandles`.
- The definition of the shape state being edited: found in `ShapeEditState`.
- The rendering of the terrain overlay: handled by `TerrainOverlay` ([editor/terrain/tools/terrain-overlay.md]).

## How it works
### Update Editor Loop
1. Check if `s` (the shape edit state) or its parent scene is null; if so, clean up state and exit.
2. Set `mouseClaimed = true` and begin the `TerrainOverlay` context.
3. Project shape points from model space to screen space using `this.overlay.project`.
4. Determine the mouse position and calculate the reach based on `REACH` and `this.overlay.pixelScale`.
5. Perform raycasting to find `local` hit information using `Raycast.screenPointToRayOrigin` and `Raycast.screenPointToRay`.
6. Check for hover points (`hover`) and side hits (`side`) using `ShapeHandles`.
7. Check for a mouse press (`pressed`) and call `this.press(s, hover, side, local)` if pressed.
8. If the mouse is down and a point is being dragged (`this.dragging >= 0` and `local`), update the point position using `ShapeHandles.rounded(local)` and call `shape.refresh()`.
9. If the mouse is released and `this.before` is set, call `this.end(s)`.
10. Draw the current state using `this.draw(ctx, screen, shape.closed, this.dragging >= 0 ? this.dragging : hover, side)` if a context exists.

### Press Action
1. Record the shape's points before the interaction into `this.before`.
2. If `hover >= 0` and `Keybord.keyDown['shift']` is true, remove the point using `ShapeHandles.remove` and return.
3. If `hover >= 0`, set `this.dragging = hover`.
4. If `side >= 0` and `local` is present, insert a new point using `ShapeHandles.insert` and set `this.dragging = side + 1`.
5. If `Keybord.keyDown['control']` and `local` is present, insert a point at the end using `ShapeHandles.insert` and set `this.dragging`.
6. Call `shape.refresh()` after any modification.

### End Action
1. Capture the shape's points after the interaction into `after`.
2. Reset `this.before` and `this.dragging`.
3. If `ShapeHandles.same(before, after)` is false, record the change using `s.record(before, after)`.

## Changing it
### Modifying Point Removal Behavior
1. Locate `private press(...)` method.
2. Adjust the condition `if (hover >= 0 && Keybord.keyDown['shift'])` to change when point removal is active.
3. Ensure `ShapeHandles.remove` is called with the correct arguments based on shape closure.

### Changing Point Addition Logic
1. Locate `private press(...)` method.
2. Modify the logic within the `else if (side >= 0 && local)` block to change how points are inserted when hovering over a side.
3. If changing insertion order, ensure `this.dragging` is set correctly to reflect the new point's index.

### Adjusting Visual Feedback During Dragging
1. Modify the `this.draw(...)` method.
2. Change the logic determining the line color or width based on `i === side` or `i === active` to alter visual cues.
3. Adjust the radius calculation `const r = (i === active ? 6 : 4) * k;` to change the size of the point markers.

## Contracts & pitfalls
- The `ShapeEditTool` relies on `Mouse.mousePosition` and `Keybord.keyDown` being updated externally before `updateEditor()` is called.
- Changes to the structure of `shape.points` (e.g., changing from `[x, y]` to a different structure) require corresponding updates in `ShapeHandles` and `this.draw`.
- The `ShapeEditState` must correctly implement `s.record(before, after)` to ensure undo functionality works correctly.
- `REACH` (9) defines the pixel tolerance for interaction; changing this affects usability.

## Configuration
No configuration.
