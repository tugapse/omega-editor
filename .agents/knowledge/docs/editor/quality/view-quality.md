# ViewQuality (`editor/quality/view-quality.ts`)

This file manages and applies the active quality settings used for rendering the editor viewport, prioritizing editor previews, then edited profiles, and finally the active game profile.

## Look here to
- How to set the editor's preview quality overrides for rendering.
- How to temporarily force the view to use a specific profile while editing.
- How to toggle the rendering of post-process effects in the viewport.
- Where to call `ViewQuality.endPlay()` after a game session concludes.
- What determines if the editor is currently previewing a custom quality setting.

## Not here
- The definition of `EngineQuality` or `PostQuality` structures ([omega-game-engine]).
- The logic for loading profiles when the game stops ([omega-game-engine]).

## How it works
### Applying View Quality
1. `ViewQuality.apply()` is called when any state changes (`setPreview`, `edit`, `hideEffects`, `endPlay`).
2. It checks if `ViewQuality.edited` is set; if so, `EngineQuality.host` is set to a copy of these overrides.
3. If `ViewQuality.edited` is null, it checks if `QualityProfiles.current` is not null; if so, `QualityProfiles.use(QualityProfiles.current)` is called.
4. If neither edited nor current profile is set, `EngineQuality.host` is set to a copy of `ViewQuality.preview`.
5. Finally, if `ViewQuality.plain` is true, `EngineQuality.host.postEffects` is set to `PostQuality.Off`.

## Changing it
### Changing the Editor Preview
1. Call `ViewQuality.setPreview(newOverrides)` with the desired `QualityOverrides`.
2. This updates the static `preview` state and immediately calls `ViewQuality.apply()`.

### Forcing a Profile During Editing
1. Call `ViewQuality.edit(profileOverrides)` where `profileOverrides` is the desired `QualityOverrides` or `null` to stop editing.
2. This updates the static `edited` state and immediately calls `ViewQuality.apply()`.

## Contracts & pitfalls
- `ViewQuality.preview` and `ViewQuality.edited` are static state variables; changes affect all instances globally.
- `ViewQuality.apply()` relies on `QualityProfiles.current` being correctly set by other parts of the system when not in preview/edit mode.
- Setting `ViewQuality.plain` to `true` overrides any post-effect settings derived from profiles or previews.

## Configuration
No configuration.
