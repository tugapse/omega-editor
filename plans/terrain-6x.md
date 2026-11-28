# Terrain: the engine's 6.1–6.4 features in the editor

Started 2026-11-28 and done the same day. The editor was at the engine 6.0 terrain: sculpt, paint, layers and chunks. This plan brings in what the engine got after that.

## What comes in

| Engine | In the editor |
| --- | --- |
| 6.1 shaping tools: `rampAt`, `terraceAt`, `stampAt`, `erodeAt` | **Esculpir** gets Rampa (drag from a point to another), Socalcos (Degrau), Carimbo (Monte / Cratera / Planalto / Vulcão; Força × 40 m is the height), Erosão |
| 6.1 `heightField` with `warp` and `island`, and `growChunk` | **Gerar relevo** gets Torção and Ilha. In **Blocos**, a new chunk carries on the relief (`growChunk`, blended 32 m into its neighbours) when "Continuar o relevo" is on (the default); otherwise it starts flat as before |
| 6.1/6.2 `TerrainVegetationBehaviour` (trees as instances) | **Plantas** tab: Árvores on/off (adds or removes the behaviour on the terrain's entity), density, woods, open ground and seed |
| 6.2/6.3 `TerrainGrassBehaviour`, `GrassKind`, `GRASS_PRESETS` | **Plantas** tab: Relva on/off, density, radius and patches, plus the kinds. Each kind has a name, colour, tip colour, height, width and share. The presets are added from buttons |
| Unreleased: caves (`addPit`, `applyCave`, `caveAt`, holes, `terrain-cave-draft.ts`) | **Grutas** tab: the same node editor as the terrain demo (Criar / Editar / Poço / Tapar). The panel holds the kind, radius and depth of the chosen node, Irregular, Aplicar and Cancelar. Nodes are drawn over the viewport |

## Decisions

1. **The cave draft lives in the engine** (`terrain-cave-draft.ts`, with `Cave`-prefixed names), moved from the terrain demo. The demo and the editor share one tested implementation.
2. **Terrain helpers are refreshed by the editor in edit mode.**
   - The scene only updates entities with `updateInEditor`. Turning that on for a terrain would also run its other behaviours.
   - Instead, `TerrainEditBehaviour` calls `refreshCaves()`, `TerrainVegetationBehaviour.refresh()` and `TerrainGrassBehaviour.refresh()` on every terrain each frame while the scene is not running. These are cheap when nothing changed.
3. **One overlay canvas over the viewport** (`TerrainOverlay`, 2D, `pointer-events: none`) draws the ramp band and the cave draft. The editor's GL helpers stay as they are.
4. **Plants are behaviours on the terrain's entity**, saved with the scene (this needed an engine fix, see below). The Plantas tab is a friendlier face for them; their generic inspector still works.
5. **The grass editor is simpler than the demo's.** It has no side-view preview and no tuft-shape sliders: a kind keeps its preset's tuft shape. The colours, sizes and share are editable.
6. **Caves in the editor have no Túnel drag mode.** Criar covers it: an entrance plus nodes. Poço stays because it is a single click.
7. **Engine version:** the editor needs the engine's develop branch (the caves and the plant-saving fix are Unreleased, the next 6.4.0). It runs against the linked `../omega-engine` (`node_modules/omega-game-engine` is a symlink; run `npm run build` in the engine first, because the editor imports its `dist`).
   - `package.json` is left at `^6.0.0`. Moving the range without a release would leave the lockfile out of step, so it should be raised to `^6.4.0` when that version is published.
   - Releasing and publishing the engine is left for the user to decide.
8. **Nothing is pushed** without the user's OK. The work is merged into the editor's develop locally.

## Found on the way

- The engine did not save `TerrainGrassBehaviour` and `TerrainVegetationBehaviour` with a scene: only their class was kept. This is fixed in the engine (Unreleased). The grass also saves its kinds, layers and wind.

## Checked

Headless Chrome against the local docker stack (omega-api-php + this build), with a test user in the local SQLite only:
- add a terrain entity, generate a relief, add a chunk (the relief carries on with no step at the border);
- trees (397) and grass on, a cave drawn with three nodes by clicking in the viewport, one made a chamber, then Aplicar;
- a ramp dragged with the mouse (the band is drawn, then the ramp is undoable);
- the scene saved to the API and the page reloaded: the chunks, the cave (its holes rebuilt), the trees and the grass kinds come back.
