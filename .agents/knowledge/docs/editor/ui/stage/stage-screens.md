# Stage Screens (`editor/ui/stage/stage-screens.ts`)

This file defines the structure and a predefined list of available screen configurations used within the editor's UI stage view.

## Look here to
- Add a new predefined screen size option to the editor UI
- Change the label key associated with an existing stage screen ID
- Determine the default size configuration for the editor stage
- Find the list of supported screen IDs for UI rendering

## Not here
- Logic for how a screen size is applied or used by the rendering engine (related to `omega-game-engine`).
- Configuration settings for the editor UI (handled elsewhere).

## How it works
### Defining Stage Screens
1. The `StageScreen` interface defines the structure for a screen, requiring an `id` (string), a `labelKey` (catalog key), and an optional `size` (`UiPoint`).
2. The constant `STAGE_SCREENS` is an array instantiation of `StageScreen`, listing concrete screen configurations like 'reference', 'full-hd', and 'phone'.

## Changing it
### Adding a new screen size
1. Define the desired `id` and `labelKey` for the new screen.
2. Determine the `UiPoint` for the new size, or set `size` to `null` if it should be dynamic.
3. Append a new object conforming to `StageScreen` to the `STAGE_SCREENS` array.

## Contracts & pitfalls
- The `id` and `labelKey` must correspond to existing catalog entries or expected UI identifiers.
- If `size` is `null`, the canvas size is determined dynamically by the system, not by this definition.
- The `STAGE_SCREENS` array must remain a `readonly` array to prevent runtime modification of available options.

## Configuration
No configuration.
