# PlayheadLine (`src/editor/animation/panel/animation-timeline/playhead-line/playhead-line.ts`)

This component renders a visual line tracking the current playhead position across animation lanes, managing its movement either via CSS animation or direct DOM manipulation based on session state.

## Look here to
- How to adjust the `DRIFT` threshold for when the line snaps to the playhead position.
- Where to modify the calculation for the line's position using `TimelineGeometry.toX`.
- How to change the animation behavior (e.g., looping or duration) when the `AnimationSession` state changes.
- How to inject and use the `AnimationSession` service to control playback state.

## Not here
- The definition of `TimelineGeometry.toX` is located in `../../../model/timeline-geometry`.
- The `AnimationSession` service logic is defined in `../../../animation-session.service`.

## How it works
### Initializing PlayheadLine
1. The component constructor runs, setting up two `effect` hooks.
2. The first `effect` monitors `this.zoom()` and `this.duration()`/`this.loop()` derived from `AnimationSession`. If `this.session.playing()` is true and duration is non-zero, it calls `this.start(zoom, duration, loop)` to begin an animation, and sets up a cleanup function to cancel it.
3. The second `effect` monitors `this.session.time()`, which triggers `untracked(() => this.follow())` to update the line's position based on the current time.

### Animation Start
1. `this.start` is called with zoom, duration, and loop status.
2. It creates an animation function `at` that uses `PlayheadLine.place(time, zoom)` to calculate the required `translateX` style.
3. It returns `this.element.animate` using the calculated start and end points, setting the duration and iteration count based on the `loop` flag.

### Following the Playhead
1. `this.follow` is called when the session time updates or when the animation is not running.
2. If `this.run` (the animation) is null, it directly sets `this.element.style.transform` using `PlayheadLine.place(time, this.zoom())`.
3. If `this.run` exists, it calculates the time difference (`off`) between the animation's current time and the session time.
4. If the minimum difference (`Math.min(off, duration - off)`) is greater than `DRIFT`, it manually updates `run.currentTime` to synchronize the animation with the session time.

## Changing it
### Changing the snapping threshold
1. Modify the constant `DRIFT` at the top of the file to change how far the line can be from the cursor before it snaps.

## Contracts & pitfalls
- The component relies on `AnimationSession` providing a non-zero `duration` when `playing()` is true for the animation to start.
- The `follow()` method assumes that `TimelineGeometry.toX` correctly maps time to pixel coordinates based on the provided `zoom`.
- The animation loop logic in `start` uses `fill: 'both'` which dictates how the animation handles the transition between the end and start points when looping.

## Configuration
No configuration.
