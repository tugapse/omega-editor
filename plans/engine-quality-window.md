# Engine Quality window

Status: done on 2026-11-29. Engine 6.6.0 released and published (phase 1); the window with preview and scene modes is on editor `feature/inspector-window` (phases 2 and 3), editor on `^6.6.0`. Phase 4 (GPU time per pass, hold to compare) not started.

Editor as built:
- `src/editor/quality/quality-model.ts` (pure, with spec): preview presets (shares of High; 1 left out), `matchingPreview`/`matchingScene`, read/write of the scene's values (terrain values over every terrain, 'mixed'), `copyPreviewToScene`, snapshots for Reset, `migrateViewportQuality`.
- `EngineQualityService`: preview in `EditorSettings.preview` (localStorage), scene changes, snapshots. Created by editor.ts so each scene is noted as opened; terrains made later are added to the snapshot before their first change.
- `FrameStatsService`: the canvas pushes frame intervals (a 600-frame ring) and its once-a-second averages; the window draws the graph in its own rAF outside the zone, at 10 Hz.
- Reset in scene mode returns to the values when the scene was opened (there is no undo for scene settings).
- Dots compare with the preset the values match, else the last clicked or matched one; in preview with none, a dot marks an override.

Engine as built:
- `src/core/render/engine-quality.ts`: `EngineQuality.host` / `.current` / `scale()` / `pick()` / `terrainDetailDistance`, `QUALITY_PRESETS`, `RenderQuality.Ultra`, `ShadowMapSize` moved here (re-exported).
- Presets: tree *density* is not in them (how wooded a world is is design); they set the trees' shadows instead (`treeShadows`, also a host override). Grass radius/density in presets are absolute values; in the host they are multipliers.
- LOD bias override: applied in `TerrainChunkRenderer.beforeRender` (camera distance ÷ bias), so it is live with no `applyLod`.
- Triplanar: `TerrainShader` compares the effective triplanar with its compiled define each draw and recompiles once; `use()` keeps the old shared program until the new one lands. `material.triplanar` is now live too.
- Atlas size already rebuilt itself live (`ShadowAtlasPass.render`).
- `Scene.applyQuality(q)` / `applyTerrainQuality(t)`: duck-typed `applyTerrainQuality` on TerrainBehaviour, TerrainGrassBehaviour, TerrainVegetationBehaviour.
- Deprecated aliases: `RenderPipeline.hostScale`, `hostDynamicResolution`, `TerrainShader.detailDistance` (the editor still uses them until phase 2).

## What it is for

A window where the engine's level of detail is set by eye: move a slider, see the viewport and the frame times change straight away.

It has two modes, kept apart:

- **Editor preview.**
  - Only what the editor shows changes. It is never saved with the scene; it is remembered in the browser.
  - For a slow GPU while editing, or to try settings before committing to them.
- **Scene (game).**
  - The scene's own settings, saved with it and used by the game when it runs.
  - **Copy preview to scene** takes what was tried in the preview into the scene.

It is a separate window: View → Windows → Engine Quality, through `WindowService.openOnce`. Settings keeps the editor's preferences (camera and so on). Its Viewport Quality section moves into this window.

## What there is today

| Setting | Where | Saved | Applies live |
|---|---|---|---|
| Resolution (`renderScale`), dynamic resolution, target FPS | `RenderPipelineSettings` (scene) | yes | yes |
| Shadows: on/off, distance, atlas 1024/2048/4096, filter, spot shadows 0–4, point shadows 0–2, cache | `RenderPipelineSettings` | yes | check atlas size (it may need the atlas rebuilt) |
| Presets Low / Medium / High, `suggestedQuality(gl)` | `RenderPipelineSettings.applyQuality` | — | yes |
| Preview resolution, preview dynamic resolution | `RenderPipeline.hostScale` / `hostDynamicResolution` (static) | no | yes |
| Terrain detail distance | `TerrainShader.detailDistance` (static) | **no**: a game cannot set it per scene | yes |
| Terrain LOD (`lodDistances` × `lodBias`) | `TerrainBehaviour`, per terrain | yes | yes (`applyLod`) |
| Triplanar | `TerrainMaterial.triplanar`, per terrain | yes | recompiles |
| Grass: `radius`, `density`, `patches` | `TerrainGrassBehaviour`, per terrain | yes | rebuilds tiles |
| Trees: `density`, `castShadows` | `TerrainVegetationBehaviour`, per terrain | yes | rescatters |
| HDR, tone mapping, exposure, saturation, contrast | `RenderPipelineSettings` | yes | yes |

The colour settings (HDR and below) are about the look, not the detail. They stay out of this window and are edited with the scene.

## The window

```
┌ Engine Quality ─────────────────────────────── ✕ ┐
│ FPS 58   Frame 12.4   GPU 15.1   idle 2.0        │
│ ▁▂▂▃▂▂▇▆▂▂▂▁▂▂  (frame time, last 10 s)          │
│ [ Editor preview ] [ Scene (game) ]              │
│ Presets: Low  Medium  High  Ultra   (Auto)       │
│ ▸ Resolution    resolution · dynamic · target FPS│
│ ▸ Shadows       on · distance · map · filter ·   │
│                 spot · point                     │
│ ▸ Terrain       detail distance · LOD · triplanar│
│ ▸ Vegetation    grass distance · grass density · │
│                 tree density                     │
│ (preview)  [Copy preview to scene]  [Reset]      │
└──────────────────────────────────────────────────┘
```

- **Stats strip** at the top, always visible: FPS, Frame, GPU and idle (the canvas's `stats`, already there), plus a small frame-time graph, so each change shows within a second.
- **A dot next to each value that differs from its preset**, and on the preset button that matches.
- **Hint on each field** saying what it costs (GPU, CPU or memory), as in Settings.
- **Preview mode:**
  - values are multipliers or overrides on top of the scene: grass at 50%, terrain LOD at 0.75, shadows off;
  - "—" means "as the scene";
  - a strip says "The game is not affected".
- **Scene mode:**
  - the real values;
  - the terrain values apply to every terrain in the scene, and show "mixed" when they differ;
  - Auto applies `suggestedQuality` for this machine.

## Engine work (release 6.6.0, together with the performance changes)

1. **One host override layer.** `EngineQuality.host` (static, never saved) replaces today's scattered `RenderPipeline.hostScale` / `hostDynamicResolution` / `TerrainShader.detailDistance`.

   ```ts
   interface QualityOverrides {
     renderScale?: number;            // multiplier
     dynamicResolution?: boolean;
     shadows?: boolean;
     shadowDistance?: number;         // multiplier
     shadowMapSize?: ShadowMapSize;
     shadowFilter?: ShadowFilter;
     maxSpotShadows?: number; maxPointShadows?: number;
     terrainDetailDistance?: number;  // m
     terrainLodBias?: number;         // multiplier
     triplanar?: boolean;
     grassRadius?: number; grassDensity?: number; treeDensity?: number; // multipliers
   }
   ```

   The pipeline, the terrain shader, the grass and the trees read `scene value ⊕ host override` through one helper. Keep `hostScale` and `hostDynamicResolution` as deprecated aliases for a release.
2. **`terrainDetailDistance` in `RenderPipelineSettings`**, saved, so a game sets it per scene. The static becomes the host override.
3. **Presets that cover everything.**
   - `applyQuality` gains Ultra and the terrain and vegetation values. Its presets move into a `QUALITY_PRESETS` table that the editor also reads, to mark which preset matches.
   - Terrain and vegetation live on behaviours, so the preset sets the pipeline and returns the terrain part. `Scene.applyQuality(q)` applies both, to every terrain.
4. **Live changes everywhere.**
   - Shadow atlas size: rebuild the atlas when it changes.
   - Triplanar from the override: part of the shader's defines key, recompiled once.
   - Grass and tree density or distance: rebuild or rescatter gradually (`perFrame`), not all in one frame.
5. **Tests:**
   - overrides combine with scene values;
   - presets set every field;
   - the saved scene never contains the overrides;
   - old scenes without `terrainDetailDistance` load with 150.

## Editor work

1. `components/engine-quality-window`, with the shared field rows from Settings (slider + number + unit + hint) and a small frame-time canvas.
2. **Preview state:**
   - `EditorSettings.viewportQuality` becomes `EditorSettings.preview: QualityOverrides`, migrating the two fields there today;
   - applied to `EngineQuality.host` through `EditorService` (as `applyViewportQuality` does now).
3. **Scene state:**
   - read and written through `scene.renderPipeline.settings` and the scene's terrains;
   - saved with the scene, as any change.
   - There is no undo for scene settings today; the window shows the scene's saved values, and Reset returns to them.
4. Copy preview to scene, Reset, presets, Auto.
5. The Settings window loses its Viewport Quality section and points to the new window.
6. Tests:
   - preview overrides go to the engine and survive a reload;
   - copying to the scene changes the scene and clears the preview;
   - the window opens once.

## Phases

1. Engine 1–5, then release 6.6.0 (asking first). The editor moves to `^6.6.0`.
2. The window in preview mode: stats strip, presets, the four groups. Settings → Viewport Quality moves here.
3. Scene mode and Copy preview to scene.
4. Later, if wanted:
   - GPU time per pass (shadows, scene, post effects), so the window shows which group costs most;
   - an A/B "hold to compare" button that shows High while held.

## Decisions taken (can be changed)

- The colour settings stay out of the window (they are the look, not the detail).
- Preview values are multipliers where the scene has a number (resolution, shadow distance, LOD, grass, trees) and overrides where it has a choice (shadow map, filter, on/off).
- In scene mode the terrain values apply to all the scene's terrains at once.
- Four presets: Low, Medium, High, Ultra. Ultra is High plus a longer shadow distance, the terrain at full detail up to 400 m, and denser and further grass.
