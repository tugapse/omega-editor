# AnimationToolbar (`src/editor/animation/panel/animation-toolbar/animation-toolbar.ts`)

This component manages the user interface elements within the animation toolbar, allowing users to select clips, set frame/duration/FPS, and control key easing for the currently active animation session.

## Look here to
- How to change the logic that determines the selected key's ease across multiple selected keys.
- Where to modify the behavior when a clip is selected or opened via the toolbar.
- How to update the animation session's frame, duration, or FPS from the toolbar inputs.
- Where the `AnimationToolbar` component is used or initialized.

## Not here
- The definition of `KeyEase` or `TrackSampler` easing presets (defined in `omega-game-engine`).
- The core logic for animation session management (handled by `AnimationSession`).
- The structure or content of the clip edits (defined in `ClipEdits`).

## How it works
### Initialization and State Derivation
1. The `AnimationToolbar` component injects `AnimationSession` and accesses easing presets via `TrackSampler.eases`.
2. The `ease` computed property reads the current `AnimationSession` clip and selection (`refs`).
3. It iterates over all selected references (`refs`), extracts the ease for the relevant key using `ClipEdits.keyAt`, and collects these eases into a `Set`.
4. If the size of the set is exactly one, the single ease is returned; otherwise, an empty string is returned.

### Setting Frame
1. `setFrame` reads the input value, converts it to a finite number (`frame`).
2. If valid, it calls `this.session.seek(frame / (this.session.clip()?.fps ?? 60))` to seek the session.
3. It then updates the input element's value to reflect the new session frame using `this.session.frame()`.

### Setting Duration and FPS
1. `setDuration` reads the input value, calls `this.session.setDuration(Number(input.value))`, and updates the input field with the resulting session duration.
2. `setFps` reads the input value, calls `this.session.setFps(Number(input.value))`, and updates the input field with the resulting session FPS.

### Setting Ease
1. `setEase` reads the selected ease value from the input element.
2. If the value is not empty, it calls `this.session.setEase(ease)`.

## Changing it
### Modifying the ease calculation logic
1. Update the logic inside the `ease` computed property in `src/editor/animation/panel/animation-toolbar/animation-toolbar.ts`.
2. Ensure that any changes to how `ClipEdits.keyAt` is used or how `refs` are processed are consistent with the desired behavior.

### Changing how frame seeking works
1. Modify the calculation within `setFrame` in `src/editor/animation/panel/animation-toolbar/animation-toolbar.ts`.
2. If the default FPS fallback needs changing, update the hardcoded `60` value in `setFrame`.

## Contracts & pitfalls
- The `ease` computed property relies on `this.session.clip()` returning a non-null value to function correctly.
- `setFrame` assumes that if `this.session.clip()?.fps` is null or undefined, the fallback FPS of 60 is acceptable.
- The `setDuration` and `setFps` methods rely on the input element successfully parsing its value into a finite number before calling the session setters.

## Configuration
No configuration.
