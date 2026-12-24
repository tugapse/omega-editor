# ViewQuality (`src/editor/quality/view-quality.ts`)

This class manages and applies the rendering quality settings used by the editor's viewport, prioritizing editor-specific overrides, then the currently loaded game profile, and finally a static preview setting.

## Look here to
- How to force the editor viewport to use a specific quality profile during editing.
- Where to set the temporary preview quality for the editor viewport.
- How to reset the quality settings after a game session ends.
- What determines which quality setting (preview, edited, or profile) is active in the viewport.

## Not here
- The definition of `EngineQuality` or `QualityOverrides` (defined in `omega-game-engine`).
- The logic for loading profiles (handled by `QualityProfiles.load`).

## How it works
### Applying Viewport Quality
1. Check if `ViewQuality.edited` is set: If true, set `EngineQuality.host` to a copy of `ViewQuality.edited`.
2. If `ViewQuality.edited` is null, check if `QualityProfiles.current` is not null: If true, apply the current profile using `QualityProfiles.use(QualityProfiles.current)`.
3. If both are null, set `EngineQuality.host` to a copy of `ViewQuality.preview`.

### Ending Play Session
1. Call `QualityProfiles.load(null)` to clear game profiles.
2. Call `ViewQuality.apply()` to update the viewport quality based on the cleared state.

## Changing it
### Changing the Editor Preview
1. Call `ViewQuality.setPreview(newOverrides)` to update the static preview setting.
2. This automatically triggers `ViewQuality.apply()` to reflect the change in the viewport.

### Setting an Active Editing Profile
1. Call `ViewQuality.edit(overrides)` passing the desired `QualityOverrides` or `null` to stop editing.
2. This automatically triggers `ViewQuality.apply()` to switch the viewport rendering mode.

## Contracts & pitfalls
- `ViewQuality.preview` and `ViewQuality.edited` are static and global state for the editor's viewport.
- `ViewQuality.apply()` is called internally by `setPreview`, `edit`, and `endPlay`, meaning any change to the static state immediately affects the viewport rendering.
- `ViewQuality.endPlay()` relies on `QualityProfiles.load(null)` to correctly clear game state before applying the fallback preview.

## Configuration
No configuration.
