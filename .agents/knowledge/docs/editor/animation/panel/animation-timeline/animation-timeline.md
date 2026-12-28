# AnimationTimeline (`src/editor/animation/panel/animation-timeline/animation-timeline.ts`)

This component renders the dope sheet interface, allowing users to view, select, scrub, and edit animation keys across various tracks over time.

## Look here to
- change the visual width of the track names column (NAMES constant)
- adjust the pixel threshold for initiating a drag operation (DRAG_FROM constant)
- modify how the timeline zooms or fits to the current clip duration
- implement custom logic for key selection during marquee dragging (pressLanes)
- change the behavior when double-clicking a lane to add a key (addAt)

## Not here
- The definition of animation sessions or clips: managed by `AnimationSession` ([animation-session.service.md]).
- The structure of clips and tracks: defined in `ClipEdits` and `TimelineGeometry` ([model/clip-edits.md], [model/timeline-geometry.md]).
- The UI components used within the timeline: `PropertyPicker` ([../property-picker/property-picker.md]), `TrackRow` ([./track-row.md]), and `PlayheadLine` ([./playhead-line/playhead-line.md]).

## How it works
### Initialization and Resizing
1. The component initializes by observing the `scroller` element's size via `ResizeObserver` in `ngAfterViewInit`.
2. `ngAfterViewInit` calls `fit()` to set the initial zoom based on the available width.
3. An `effect` runs on `session.uri()` changes, triggering `fit()` if the URI changes to ensure the view updates correctly.

### Timeline Rendering and Data Flow
1. The `rows` computed signal derives the list of `TrackRow` objects by querying `session.root()` and `session.clip().tracks`.
2. The `times` computed signal calculates the specific time points where keys exist for the current clip.
3. The `until` computed signal determines the total time span displayed, based on the clip duration (plus 20% buffer) or the panel width, whichever is greater.
4. The `lane` and `marks` computed signals translate the calculated time span (`until`) into pixel coordinates for rendering the timeline lanes and time markers.

### User Interaction: Scrubbing and Panning
1. Scrubbing is initiated by calling `scrub(event)` when a pointer event occurs (if `event.button` is false).
2. `scrub` pauses the session and uses `session.seek()` to move the playback head based on the pointer's X position mapped via `TimelineGeometry.toTime`.
3. `follow` is used to maintain pointer tracking during drag/scrub operations, updating the session position via the provided callback.

### User Interaction: Key Selection and Dragging
1. **Single Key Selection/Drag:** `pressKey` calls `press`, which checks if the key is already selected (`this.selected`). If not selected, it sets the selection to just that key. If selected, it enters a drag mode (`follow`) where the session is updated via `session.dragSelected` based on pointer movement, until the drag ends.
2. **Multi-Key Selection (Shift/Ctrl/Meta):** If modifiers are held during a press, `press` updates the selection to include or exclude the new keys relative to the existing selection.
3. **Marquee Selection:** `pressLanes` initiates a drag over the lanes. The `follow` callback updates the `marquee` signal, and on every move, it calculates which keys fall within the marquee area (`keysIn`) and adds them to the selection, while preserving any keys already selected (`kept`).

## Changing it
### Adjusting Zoom/Fit Behavior
1. Modify the `fit()` method to use a different calculation for the initial zoom level, potentially incorporating a different buffer or width constraint.
2. Update the `onWheel` handler to change the zoom factor calculation (e.g., changing `0.0015` in `Math.exp(-event.deltaY * 0.0015)`).
3. Update the `until` computed signal if the time span calculation needs to change (e.g., changing the `1.2` multiplier).

### Changing Drag Sensitivity
1. Modify the constant `DRAG_FROM` to change the minimum pixel movement required before a pointer press is treated as a drag action.

### Modifying Key Addition on Double Click
1. Change the logic inside `addAt` to trigger a different action instead of calling `this.session.addKey()`, perhaps opening a modal or modifying the key value instead.

## Contracts & pitfalls
- The `scroller` element must exist and have the ID 'scroller' for `ngAfterViewInit` to succeed.
- The `AnimationSession` must provide valid `root()` and `clip()` objects for `rows` and `times` computed signals to return non-empty arrays.
- `TimelineGeometry.toTime` and `TimelineGeometry.toX` must be consistent with how `session.seek` and pointer coordinates are mapped, especially during `onWheel` and `scrub`.
- `follow` relies on global `window` event listeners; ensure pointer IDs are correctly managed if multiple pointers are active.
- `keysIn` relies on querying DOM elements (`.row:not(.all)`) and their bounding boxes, which is brittle if the underlying HTML structure changes.

## Configuration
No configuration.
