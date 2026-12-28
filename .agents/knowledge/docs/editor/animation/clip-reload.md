# ClipReload (`src/editor/animation/clip-reload.ts`)

This file provides a static utility class to reload an `Animator`'s animation clips while attempting to preserve the current pose of the animated model.

## Look here to
- How to reload an `Animator`'s clips without resetting the current pose?
- What is the correct sequence to call to ensure only one clip reload happens per `Animator`?
- How to fetch the necessary animation resources (`anim` kind) from a URI?
- Where is the `playOnStart` flag manipulated during the reload process?

## Not here
- The definition or structure of `Animator` or `ModelPartUri` (defined in `omega-game-engine`).
- The implementation details of `Resources.for().getModel()` or `Resources.for().getAnimation()`.

## How it works
### Reloading an Animator's Clips
1. Call `ClipReload.of(animator)` to initiate the reload process for a specific `Animator`.
2. `ClipReload.of` checks `ClipReload.waiting` to ensure only one reload operation is pending for that `Animator`, queuing subsequent calls if necessary.
3. The process proceeds to `ClipReload.still(animator)`.
4. `ClipReload.still` concurrently fetches all URIs listed in `animator.clipUris` by calling `ClipReload.fetch(uri)` for each.
5. Before reloading, `animator.playOnStart` is temporarily set to `false`.
6. `animator.reloadClips()` is called within a `try...finally` block.
7. The `finally` block ensures `animator.playOnStart` is restored to its original value, regardless of the reload success.

### Fetching Animation Resources
1. `ClipReload.fetch(uri)` parses the URI using `ModelPartUri.parse(uri)`.
2. If the parsed part's kind is 'anim', it retrieves the model using `Resources.for().getModel(part.modelUri)`.
3. Otherwise, it retrieves the animation directly using `Resources.for().getAnimation(uri)`.

## Changing it
### Modifying the Reload Sequence
1. If the order of operations needs changing (e.g., setting `playOnStart` before fetching), modify the logic within `ClipReload.still`.
2. Ensure that any changes to `animator.playOnStart` are correctly wrapped in a `try...finally` block to restore the original state.

## Contracts & pitfalls
- The `ClipReload.of` method uses `WeakMap` to track pending operations; ensure that the `Animator` object lifecycle is managed correctly to prevent memory leaks if the map isn't cleared.
- The temporary disabling of `animator.playOnStart` is only safe because the reload happens in a block where nothing saves the scene.
- The `fetch` method relies on `ModelPartUri.parse` correctly identifying the resource type; incorrect URI formats will result in fetching the animation directly, bypassing model URI parsing.

## Configuration
No configuration.
