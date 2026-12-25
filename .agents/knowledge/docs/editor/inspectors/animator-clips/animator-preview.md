# AnimatorPreview (`editor/inspectors/animator-clips/animator-preview.ts`)

This file provides static utility methods for controlling and previewing animation clips on an `Animator` instance within the editor environment.

## Look here to
- How to start playing the default animation clip on an `Animator`?
- How to force an `Animator` to play a specific clip while in editor mode?
- What should happen if the currently playing clip is removed or renamed?

## Not here
- The definition or structure of the `Animator` class itself (it is imported from `omega-game-engine`).

## How it works
### Playing the default clip
1. Check if `animator.defaultClip` exists and if the clip can be retrieved via `animator.getClip(animator.defaultClip)`.
2. If true, use `animator.defaultClip` as the name; otherwise, use the name of the first clip in `animator.clipList`.
3. If a valid `name` is found, call `animator.play(name)`.

### Playing a specific clip in editor mode
1. Check if the clip specified by `name` exists using `animator.getClip(name)`. If not, exit.
2. Set `animator.playInEditor = true`.
3. Call `animator.play(name)`.

### Maintaining playback after clip reload
1. Check if `animator.currentClip` is null.
2. If null, call `AnimatorPreview.playDefault(animator)` to resume playback.

## Changing it
### Modifying default clip selection logic
1. Adjust the logic within `AnimatorPreview.playDefault` to change how the fallback clip name is determined when `animator.defaultClip` is missing or invalid.

### Changing editor playback behavior
1. Modify `AnimatorPreview.play` to alter the side effects of setting `animator.playInEditor = true` or how `animator.play(name)` is called.

## Contracts & pitfalls
- `playDefault` relies on `animator.clipList[0]` existing if `animator.defaultClip` is not set or invalid.
- `play` requires that the clip name passed to it corresponds to an existing clip accessible via `animator.getClip(name)`.
- `keepPlaying` assumes that if `animator.currentClip` is null, restarting playback using `playDefault` is the desired recovery action.

## Configuration
No configuration.
