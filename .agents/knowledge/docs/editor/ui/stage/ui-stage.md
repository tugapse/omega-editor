# UiStage (`src/editor/ui/stage/ui-stage.ts`)

This component manages all user interactions within the UI stage, handling selection, movement, resizing, panning, zooming, and keyboard manipulation of scene entities.

## Look here to
- How to implement a custom drag behavior for a specific `StageHandle` type.
- Where to modify the logic for determining if a pointer event results in a click versus a drag.
- How to hook into the entity selection change event when interacting with the stage.
- Where the stage view panning logic is triggered during a drag session.
- How to adjust the sensitivity for mouse wheel zooming.

## Not here
- The definition of `SceneEntity` or `UiNode` structures: defined in `omega-game-engine`.
- The service responsible for emitting entity selection changes: [editor/scene/tree/scene-tree.service.md].
- The logic for building visual marks (guides/handles): `StageMarksBuilder` (internal).
- The implementation details of entity movement history tracking: [editor/ui/stage/rect-history.service.md].

## How it works
### Pointer Interaction Flow (down -> move -> up)
1. `down($event)` is triggered: Checks if the target is a button; if not, focuses the host and captures the pointer.
2. A `Session` is initialized.
3. If a `StageHandle` is present and an entity is selected, `hold` is called to initiate a drag session.
4. Otherwise, `StagePicking.at` and `StagePicking.choose` determine if an entity is clicked or selected.
5. If an entity is dragged (either selected or picked), `hold` is called with 'move'.
6. `move($event)` is triggered: If a session exists, it checks if movement exceeds `CLICK` threshold.
7. If dragging an entity, `StageDrag.to` calculates the new bounding box and updates guides via `this.guides.set()`.
8. If the event buttons indicate panning (button 6), `this.stage.view.pan` is called.
9. `up($event)` is triggered: The session is cleared. If movement occurred, `this.rects.moved` is called to record the change; otherwise, if a click occurred, `this.select` is called.

### Keyboard Nudging Flow
1. `key($event)` is triggered: Checks for modifier keys; if 'f' is pressed, `this.stage.view.fit()` is called.
2. If an arrow key is pressed and the selected node is not in layout, `this.nudging` is set up using `RectHistoryService.stateOf(node.rect)`.
3. The node's `rect.position` is adjusted based on the arrow direction and `shiftKey` state.
4. `keyUp($event)` is triggered: If `this.nudging` is active, `this.rects.moved` is called to finalize the movement history, and `this.nudging` is reset.

## Changing it
### Modifying Drag/Resize Behavior
1. Modify the logic inside `hold` to alter how `StageDrag` is instantiated, potentially changing the `StageSnap.lines` arguments.
2. Update the `StageHandle` type or logic within `down` if new handles need specific handling.
3. If the drag needs to affect the view instead of an entity, adjust the condition checking for `s.drag` vs. `event.buttons & 6` in `move`.

### Changing Click/Selection Logic
1. Modify the condition `keeps` in `down` to change when an existing selection is maintained during a pointer down event.
2. Adjust the threshold `CLICK` constant if the definition of a "click" needs to change.
3. Update the logic in `up` to change what happens when `s.moved` is false but `s.click` is defined.

## Contracts & pitfalls
- The `StagePicking.at` and `StagePicking.choose` functions must correctly map screen coordinates to entities/nodes.
- The `StageDrag` implementation relies on `node.entity.getBehaviour(UiRect)` returning a valid structure for `to()`.
- Keyboard nudging relies on `RectHistoryService.stateOf(node.rect)` correctly capturing the pre-move state.
- The `marks` computed property uses `JSON.stringify` for equality checking; ensure the structure of `StageMarksBuilder` output is stable if this check is to remain efficient.

## Configuration
No configuration.
