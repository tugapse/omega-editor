# AnimationTimeline (`src/editor/animation/panel/animation-timeline/animation-timeline.ts`)

This component renders the timeline view, allowing users to visualize, select, and manipulate animation keys across various tracks based on the current animation session.

## Look here to
- How to change the zoom level using Ctrl + wheel while keeping the pointer position fixed.
- Where to modify the pixel threshold (`DRAG_FROM`) required to initiate a drag operation on a key.
- How to implement logic for selecting all keys at a specific time across all tracks.
- Where to hook into the session to automatically adjust the view when a new clip URI is loaded.
- How to capture mouse/pointer events for key selection, dragging, or adding new keys.

## Not here
- The definition of a track or its properties: handled by `TrackRow` ([./track-row.md]).
- The core animation data structure and session management: handled by `AnimationSession` ([../../animation-session.service.md]).
- The geometry calculations for converting time to screen coordinates: handled by `TimelineGeometry` (inline).
- The specific UI element for picking properties: handled by `PropertyPicker` ([../property-picker/property-picker.md]).

## How it works
### Initializing and Resizing
1. The component initializes, setting up a `ResizeObserver` on the scroller element to track its width, which updates the `width` signal.
2. `ngAfterViewInit` calls `fit()` to set the initial zoom based on the clip duration and available width.
3. An `effect` monitors `session.uri()`: if the URI changes, it calls `fit()` to adjust the view to the new clip's duration.

### Rendering Tracks and Time
1. The `rows` computed property derives the list of `TrackRow` objects by querying `session.root()` and `session.clip()`.
2. The `times` computed property calculates the specific times where keys exist across all tracks in the current clip.
3. The `until` computed property determines the maximum time displayed, based on the clip duration (plus 20%) or the panel width/zoom.
4. The `lane` and `marks` computed properties translate the calculated time range (`until`) into pixel coordinates for display.

### Pointer Interaction (Scrubbing and Selection)
1. `scrub(event)`: If the pointer is not a button press, it pauses the session and uses `session.seek()` to move the playback head to the time corresponding to the pointer's X position.
2. `pressLanes(event)`: If the pointer is within a lane, it initiates a drag operation (`follow`). During the drag, it updates the `marquee` signal and adds any keys falling within the marquee area to the selection.
3. `press(event, refs, isIn)`: Handles key selection/dragging. If dragging starts (`moved` is true), it calls `session.dragSelected()` based on the pointer movement relative to the zoom level.

## Changing it
### Adjusting the view fit on URI change
1. Modify the `effect` block in the constructor to change the condition under which `this.fit()` is called (e.g., check for specific clip properties instead of just URI).
2. If changing the logic, ensure `this.shownUri` is correctly updated to maintain the state tracking.

### Changing drag sensitivity
1. Modify the constant `DRAG_FROM` at the top of the file to change the pixel distance required to register a drag instead of a click.

### Modifying key selection behavior
1. Adjust the logic within `press()` to alter how `session.selection.set()` is called when shift/ctrl/meta keys are held, specifically changing how `others` and `refs` are combined.

## Contracts & pitfalls
- The component relies on `session.clip()` and `session.root()` returning valid objects to populate `rows` and `times`; otherwise, empty arrays are returned.
- `TimelineGeometry.toTime` and `TimelineGeometry.toX` must correctly handle the relationship between `this.width()` and `this.zoom()` to prevent coordinate mismatches during interaction.
- The `follow` method relies on global `window` event listeners; ensure cleanup in `ngOnDestroy` is robust.
- `keysIn(area)` assumes the DOM structure of lanes (`.row:not(.all)`) is consistent with the `rows()` output.

## Configuration
No configuration.
