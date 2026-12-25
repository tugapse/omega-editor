# ClipHistory (`src/editor/animation/model/clip-history.ts`)

This class manages the history of animation clips, allowing for undo and redo operations based on user interactions.

## Look here to
- How to start a new history sequence with a specific clip using `open`.
- How to record a clip change while grouping sequential, similar gestures.
- What conditions must be met to successfully undo or redo the current clip state.
- What the maximum number of historical clips stored is.

## Not here
- The definition or structure of `AnimationClipData` (it is imported from `omega-game-engine`).
- The specific implementation of gesture recognition logic (it is passed into the `change` method).

## How it works
### Initializing History
1. An instance of `ClipHistory` is created, initializing `past` and `future` signals to empty arrays, and `last` to null.

### Recording a Clip Change
1. `change(next, gesture, within, now)` is called with a new clip (`next`).
2. It checks if the new clip is different from the current clip (`this.clip()`) and if a grouping condition is met (`joins`).
3. If `joins` is false (i.e., a new distinct change or gesture starts), the current clip is pushed onto the `past` history, capped at `LIMIT`.
4. The `future` history is cleared.
5. `this.last` is updated to track the current gesture and time if a gesture was provided.
6. `this.clip` is updated to `next`.

### Undoing History
1. `undo()` calls `step(this.past, this.future)`.
2. `step` checks if there is a current clip and a clip in the `past` history.
3. If valid, the last element is removed from `past` and moved to `future`.
4. `this.clip` is set to the clip retrieved from the `past` history.

### Redoing History
1. `redo()` calls `step(this.future, this.past)`.
2. `step` checks if there is a current clip and a clip in the `future` history.
3. If valid, the last element is removed from `future` and moved to `past`.
4. `this.clip` is set to the clip retrieved from the `future` history.

## Changing it
### Adjusting History Limit
1. Modify the `LIMIT` constant at the top of the file to change the maximum number of clips stored in `past`.

### Modifying Gesture Grouping Threshold
1. Change the `TOGETHER` constant to alter how close in time (ms) consecutive gestures must be to be treated as a single step.

## Contracts & pitfalls
- The `change` method relies on `performance.now()` being available and accurate for time-based grouping.
- The `step` method assumes that the `from` signal (past or future) contains at least one element when called by `undo` or `redo`, otherwise it returns false.
- The `past` history is strictly capped at `LIMIT` elements.

## Configuration
No configuration.
