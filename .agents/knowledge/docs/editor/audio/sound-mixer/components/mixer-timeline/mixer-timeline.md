# MixerTimelineComponent (`src/editor/audio/sound-mixer/components/mixer-timeline/mixer-timeline.ts`)

This component renders the primary timeline view, managing note display, user interactions like dragging and resizing, marquee selection, and handling external drag-and-drop inputs from the sidebar.

## Look here to
- How do I change the calculation for the total required width of the timeline container?
- Where should I modify the logic for automatically scrolling the timeline to keep the playhead visible?
- How do I implement a new type of interaction (e.g., snapping to a grid) during note movement?
- What are the entry points for handling notes dropped from the sidebar (presets or patterns)?
- How can I adjust the visual representation of the marquee selection box?

## Not here
- The definition of `SynthNote` or `SynthPreset` data structures: see [editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md).
- The core state management logic for notes and tracks: see [SoundMixerStateService](/sound-mixer-state.service.md).
- The playback control logic: see [SoundMixerPlaybackService](/sound-mixer.service.md).

## How it works
### Timeline Initialization and Sizing
1. The component calculates `timelineWidth` based on `state.totalDuration()` and `state.pixelsPerSecond()`, adding fixed header widths.
2. It calculates `timelineHeight` based on the number of tracks provided by `state.tracks().length`.
3. `rulerTicks` generates time points based on the calculated `timelineWidth` and `state.pixelsPerSecond()`.
4. `gridStepPx` and `beatStepPx` determine the pixel width for grid and beat snapping based on `state.snapSeconds()` or `state.beatDuration()`.

### Ruler Seeking
1. `onRulerClick` captures a click event on the ruler area.
2. It converts the pixel `x` coordinate to a raw time value using `state.pixelsPerSecond()`.
3. It emits the snapped time via `seek.emit(this.state.snapTime(rawTime))`.

### Marquee Selection
1. `onCanvasPointerDown` initiates selection if the click is not on a note or header, setting the initial `marquee` state.
2. `onWindowPointerMove` updates the `marquee` state based on pointer movement, provided a marquee is active.
3. `updateMarqueeSelection` converts the current marquee box coordinates into time and track range, calling `state.selectInRange()` with the additive flag.
4. `onWindowPointerUp` clears the marquee state.

### Note Manipulation (Move/Resize)
1. `onNotePointerDown` starts a `moveSession` if a note is clicked, capturing base note positions.
2. `onResizePointerDown` starts a `resizeSession` if a note edge is clicked, capturing the base duration.
3. `onWindowPointerMove` checks for active sessions:
    - If `resizeSession` is active, it calculates the time delta (`deltaTime`) and calls `state.resizeNoteDuration()`.
    - If `moveSession` is active, it calculates the time and track delta, calling `state.moveNotes()`.
4. `onWindowPointerUp` resets both `moveSession` and `resizeSession`.

### External Drag-and-Drop
1. `onDragOver` checks for `externalDrag` payload. It calculates the snapped time and track index based on mouse position.
2. It sets `dragPreview` to show a visual representation of the dropped item (preset or pattern) at the current location.
3. `onDrop` finalizes the drop: it calls `state.addNoteFromPreset()` or `state.placePattern()` based on `externalDrag.type`, and emits `externalDropHandled`.

## Changing it
### Adjusting Timeline Width Calculation
1. Modify the `timelineWidth` computed property in `MixerTimelineComponent`.
2. Adjust the constants used for `trackHeaderWidth` or the fixed offset (160) if the layout changes.

### Changing Snap/Grid Behavior
1. Modify the `gridStepPx` computed property to use a different default value or logic for determining the step size.
2. If snapping logic needs to change, modify how `state.snapTime()` is called within `onRulerClick` or `onDragOver`.

### Modifying Note Movement Logic
1. Adjust the threshold (3 pixels) in `onWindowPointerMove` to change when a move or resize session is considered "moved" or "resized."
2. Change the calculation for `deltaTrack` in `onWindowPointerMove` if track height scaling changes.

## Contracts & pitfalls
- The component relies heavily on `SoundMixerStateService` to maintain the canonical state of notes and tracks; any change to state mutation methods must be reflected here.
- `localPoint` assumes the timeline element (`timelineRef`) is correctly positioned and scrollable; failure to initialize `timelineRef` will cause runtime errors.
- `onWindowPointerMove` relies on the `trackHeight` constant (68) being accurate for correct vertical movement calculation.
- The drag preview calculation in `onDragOver` assumes `duration` exists on the preset/pattern, falling back to 0.5 if missing.

## Configuration
No configuration.
