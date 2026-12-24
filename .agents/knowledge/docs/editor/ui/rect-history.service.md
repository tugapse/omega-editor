# RectHistoryService (`src/editor/ui/rect-history.service.ts`)

This service manages the undo/redo history specifically for the positional and dimensional state of UI rectangle entities within the editor scene.

## Look here to
- how to record a move action for a `SceneEntity` using `moved`
- what data structure `RectState` represents for history tracking
- how to apply a modification to a rectangle and record it as history using `change`
- where to find the translation key for move history labels (`tr('label.history_move', ...)`).

## Not here
- The core logic for scene entity manipulation: handled by [EditorService](/editor/core/editor.service.md).
- The mechanism for storing and retrieving history steps: handled by [SceneHistoryService](/editor/scene/history/scene-history.service.md).
- The definition of `SceneEntity` or `UiRect`: defined in `omega-game-engine`.

## How it works
### Recording a move action
1. `moved(entity, before)` is called with the entity and its previous state (`before`).
2. It retrieves the current `UiRect` from the entity.
3. It calculates the current state (`after`) using `RectHistoryService.stateOf(rect)`.
4. If `after` equals `before` (based on JSON string comparison), the function returns early.
5. A setter function (`set`) is defined which, upon execution, updates the entity's `UiRect` behaviour using the provided state, throwing an error if the entity is missing.
6. `this.history.record` is called, passing a history object containing the label, the undo function (which calls `set(before)`), and the redo function (which calls `set(after)`).

### Applying a change and recording history
1. `change(entity, edit)` is called with the entity and a callback function (`edit`).
2. The current state of the rectangle (`before`) is captured using `RectHistoryService.stateOf(rect)`.
3. The provided `edit` function is executed on the rectangle.
4. `this.moved(entity, before)` is called to record the resulting change in history.

## Changing it
### Modifying the state captured in history
1. Update the `RectState` type definition if new properties need tracking.
2. Update `RectHistoryService.stateOf` to correctly clone and include the new properties from `UiRect`.
3. Ensure the `moved` method correctly uses the new state structure when calling `this.history.record`.

## Contracts & pitfalls
- The `moved` method assumes that if `entity.getBehaviour(UiRect)` returns a rect, the entity will still exist when the undo/redo functions are called, or it will throw an error.
- The comparison `JSON.stringify(after) === JSON.stringify(before)` is used to determine if a move occurred; this is brittle if object key ordering changes unexpectedly.
- The `set` function relies on `this.editor.scene?.getEntitieByUuid(uuid)?.getBehaviour(UiRect)` succeeding; failure results in an error being thrown.

## Configuration
No configuration.
