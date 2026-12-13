# GameView (`src/editor/scene/game-view.ts`)

This file manages the logic for determining the active camera in the game view and handles the configuration and calculation of screen aspect ratios for game rendering.

## Look here to
- determine which camera should be active in the game view based on runtime state and entity presence
- implement the logic for fitting a specific aspect ratio within given screen dimensions
- read or set the currently selected game aspect ratio from local storage
- understand the relationship between `Camera` and `SceneEntity` in the context of the game view

## Not here
- The definition of `Camera` or `SceneEntity` itself (see `omega-game-engine`)
- The internationalization translation functions (see [i18n/i18n.md](/i18n/i18n.md))
- The main application entry point logic (see [main.md](/main.md))

## How it works
### Determining the active camera
1. Check if the game is running (`running`) AND if a `current` camera exists AND if `current` is not the `editorCamera` AND if `current` is active AND if `current` is included in the provided `objects` array. If all true, return `current`.
2. Otherwise, return the result of `Camera.findMain(objects)`.

### Calculating aspect fit
1. Check if `ratio` is not greater than 0 OR if `width` or `height` are not positive. If true, return `{ width, height }` unchanged.
2. If `width / height` is greater than `ratio`, calculate and return `{ width: Math.max(1, Math.round(height * ratio)), height }`.
3. Otherwise, calculate and return `{ width, height: Math.max(1, Math.round(width / ratio)) }`.

### Reading/Storing Game Aspect
1. `readGameAspect()` attempts to retrieve the aspect ID from `localStorage` using `ASPECT_KEY`. If retrieval fails or the stored ID is not in `GAME_ASPECTS`, it defaults to `'free'`.
2. `storeGameAspect(id)` attempts to set the provided `id` into `localStorage` using `ASPECT_KEY`, silently ignoring errors (e.g., in private window contexts).

## Changing it
### Modifying available aspect ratios
1. Update the `GAME_ASPECTS` constant array with new ratio objects.
2. If adding a new ratio, ensure the corresponding translation key is available in the i18n system.
3. Update any consuming code that iterates over `GAME_ASPECTS` to handle the new structure if necessary.

### Changing the default aspect ratio on load
1. Modify the logic within `readGameAspect()` to change the fallback value from `'free'` to a different `GameAspectId` upon failure or absence in `localStorage`.

## Contracts & pitfalls
- `gameViewCamera` relies on `Camera.findMain(objects)` correctly identifying the main camera when the runtime conditions are not met.
- `fitAspect` assumes that if `ratio` is 0, the result should be the full viewport dimensions (`{ width, height }`).
- `readGameAspect` defaults to `'free'` if `localStorage` access fails or if the stored value is invalid against `GAME_ASPECTS`.
- `storeGameAspect` silently ignores errors during `localStorage.setItem`, which may mask issues in restricted environments.

## Configuration
No configuration.
