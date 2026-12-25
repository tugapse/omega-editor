# GameQuality (`src/runtime/game-quality.ts`)

This file manages and applies the visual quality profiles for a running game instance, determining the appropriate rendering settings based on the provided context.

## Look here to
- How do I initialize the game's visual quality settings?
- Where is the logic to select the best quality profile for a specific WebGL2RenderingContext?
- How can I pass a custom set of quality profiles to the game engine?

## Not here
- The definition of `QualityProfiles` or `QualityProfileSet`: these are imported from `omega-game-engine`.
- The specific implementation of `QualityProfiles.suggested(gl)`: this logic resides within `omega-game-engine`.

## How it works
### Starting Game Quality
1. `GameQuality.start` is called with a `QualityProfileSet` (or null) and a `WebGL2RenderingContext`.
2. `QualityProfiles.load(set)` is executed to load the project's profiles, using the provided set if not null.
3. `QualityProfiles.use(QualityProfiles.suggested(gl))` is executed, which determines the suggested profile based on the `gl` context and applies it.

## Changing it
### Changing the suggested quality logic
1. Modify the call to `QualityProfiles.suggested(gl)` within `GameQuality.start` if the default suggestion mechanism needs overriding.
2. Ensure the `QualityProfileSet` passed to `GameQuality.start` is correctly structured if custom profiles are required.

## Contracts & pitfalls
- The `gl` parameter must be a valid `WebGL2RenderingContext` for `QualityProfiles.suggested(gl)` to function correctly.
- If `set` is null, no project-specific profiles are loaded, relying entirely on the engine's default suggestions.

## Configuration
No configuration.
