# ViewportPace (`editor/viewport/canvas/viewport-pace.service.ts`)

This service manages the frame pacing logic for the canvas viewport, determining when drawing or updating should occur based on application focus and state.

## Look here to
- determine if the canvas should be actively drawn or updated in the current frame
- find out how the service reacts when the user clicks outside an active editor window
- check the conditions under which the canvas is considered 'covered' or 'behindWindow'
- understand the logic that dictates the frame work ('draw', 'update', 'nothing')
- see how the service subscribes to changes in active and open windows

## Not here
- The definition of what constitutes a 'canvas' view: found in [editor/core/editor-state.service.md](/editor/core/editor-state.service.md).
- The mechanism for unfocusing windows: handled by [editor/shell/window/window.service.md](/editor/shell/window/window.service.md).
- The state of the editor host's playback: managed by [editor/core/editor-host.service.md](/editor/core/editor-host.service.md).

## How it works
### Determining Frame Work
1. Check if `this.awake` is true; if so, return 'draw'.
2. Check if the editor host is playing (`this.host.host?.playing`); if so, proceed to step 3.
3. Check if the canvas is covered (`this.covered()`): if true, return 'update' if playing, otherwise return 'nothing'.
4. Check if the canvas is behind an active window (`this.behindWindow()`): if true, proceed to step 5.
5. Check if the canvas is playing OR if it is not behind a window OR if enough time has passed since the last frame (`now - this.lastFrame >= SLOW_FRAME_MS`): if true, return 'draw', otherwise return 'nothing'.

### Handling Pointer Down Event
1. An event fires on `document` via `this.onPress`.
2. If the target is not within an `editor-window`, call `this.windows.unfocus()` for all floating windows.

## Changing it
### Adjusting Frame Pacing Threshold
1. Modify the constant `SLOW_FRAME_MS` to change the minimum time required before a 'draw' occurs when not actively focused.
2. No other files need to change as this is a local constant.

### Changing Wake/Draw Logic
1. Modify the `wake()` method to change the condition under which the canvas becomes 'awake'.
2. Modify the `drawn(now: number)` method to change how `lastFrame` or `awake` is reset.

## Contracts & pitfalls
- The service relies on `this.windows.windows$` and `this.windows.activeWindowId$` providing synchronous values via `toSignal` with `requireSync: true`.
- The `onPress` handler relies on the DOM structure containing elements with the selector `editor-window`.
- The `covered()` computation relies on `this.state.centralView()` being exactly `'canvas'` to avoid being covered by the central view.
- The logic assumes that if `this.awake` is true, a 'draw' is always required regardless of other states.

## Configuration
No configuration.
