# MixerTimelineComponent (`editor/components/sound-mixer/components/mixer-timeline/mixer-timeline.ts`)

This component renders the visual timeline interface for the sound mixer, handling note manipulation (moving, resizing, selection) and external drag-and-drop operations.

## Look here to
- How to change the visual representation of the timeline width or height based on state changes.
- Where to implement logic for snapping time when a user clicks on the ruler.
- How to modify the behavior when a user drags a note to move or resize it.
- Where to hook into the drag preview when dropping a preset or pattern from the sidebar.
- How to change the grid snapping behavior or the pixel size of the beat step.

## Not here
- The definition of `SynthPreset` or `SoundPatternPreset`: see [editor/models/synth.types.md](/editor/models/synth.types.md).
- The internationalization helper functions: see [i18n/i18n.md](/i18n/i18n.md).
- The core state management logic for notes: see [SoundMixerStateService](/sound-mixer-state.service.md).

## How it works
### Timeline Initialization and Sizing
1. The component calculates `timelineWidth` based on `state.totalDuration()` and `state.pixelsPerSecond()`, adding fixed offsets for headers.
2. `timelineHeight` is calculated based on the number of tracks reported by `state.tracks()`.
3. `rulerTicks` are computed to determine the time markers displayed on the ruler, based on the calculated width.
4. `gridStepPx` and `beatStepPx` are computed to determine the pixel size of the grid lines based on `state.snapSeconds()` or `state.beatDuration()`.

### Ruler Seeking
1. `onRulerClick` captures a mouse click event on the timeline area.
2. It converts the click's X coordinate (relative to the timeline) into a raw time value using `state.pixelsPerSecond()`.
3. It emits the snapped time via the `seek` output event using `state.snapTime()`.

### Marquee Selection
1. `onCanvasPointerDown` is triggered when the user clicks on an empty area of the timeline (excluding notes, headers, etc.).
2. If no modifier keys are held, `state.clearSelection()` is called.
3. A `MarqueeBox` is initialized, and the `marquee` signal is set.
4. `onWindowPointerMove` updates the `marquee` signal with the current pointer position.
5. `updateMarqueeSelection` converts the current `MarqueeBox` coordinates into time and track ranges and calls `state.selectInRange()`.
6. `onWindowPointerUp` clears the `marquee` signal.

### Note Movement and Resizing
1. `onNotePointerDown` initiates a `moveSession` upon clicking a note. It captures the initial state of all selected notes.
2. `onResizePointerDown` initiates a `resizeSession` upon clicking a note's resize handle.
3. `onWindowPointerMove` checks for active sessions:
    - If `resizeSession` is active, it calculates the time delta (`deltaTime`) and calls `state.resizeNoteDuration()` on the relevant note.
    - If `moveSession` is active, it calculates the time delta and track delta, then calls `state.moveNotes()` for all base notes.
4. `onWindowPointerUp` resets both `moveSession` and `resizeSession`.

### External Drag-and-Drop
1. `onDragOver` checks for `externalDrag` payload.
2. It calculates the snapped time and the target track index based on the event coordinates.
3. If the payload is a 'preset', `dragPreview` is set to show a new note block.
4. If the payload is a 'pattern', `dragPreview` is set to show a block spanning multiple tracks.
5. `onDrop` finalizes the action: if 'preset', it calls `state.addNoteFromPreset()`; if 'pattern', it calls `state.placePattern()`.
6. `externalDropHandled` is emitted upon successful drop.

## Changing it
### Adjusting Timeline Dimensions
1. Modify `trackHeight` or `rulerHeight` constants to change the base visual sizes.
2. Update the calculation within `timelineWidth` computed property if the required header width or minimum duration changes.
3. Update `timelineHeight` computed property if the fixed vertical padding needs adjustment.

### Changing Snap/Grid Behavior
1. Modify the logic within `gridStepPx` computed property to change the default snap interval or the fallback calculation using `state.snapSeconds()` or `state.beatDuration()`.
2. Adjust the minimum value check (`Math.max(8, ...)` ) in `gridStepPx` if a different minimum pixel size is required.

### Modifying Note Manipulation Sensitivity
1. In `onWindowPointerMove`, adjust the threshold values (e.g., `3` in `Math.abs(dx) > 3`) to change how far the mouse must move before a move or resize session is considered active and history is pushed.

## Contracts & pitfalls
- The component relies heavily on `SoundMixerStateService` providing accurate, up-to-date values for `totalDuration()`, `pixelsPerSecond()`, and `tracks()`.
- Coordinate calculations in `localPoint` assume the element has scrollable content and correctly maps client coordinates to internal scroll positions.
- Note movement/resizing relies on the initial state captured in `moveSession`/`resizeSession` being accurate at the moment of pointer down.
- The drag preview calculation in `onDragOver` assumes `duration` on presets/patterns is a valid time value convertible to pixels.

## Configuration
No configuration.
