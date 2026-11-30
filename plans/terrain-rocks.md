# Terrain stones and rocks

Planned on 2026-11-29. There are two new behaviours for a terrain entity, written in the editor first and moved into the engine (6.9.0) on 2026-11-30, with the erosion rules: `src/terrain/terrain-rock-mesh.ts`, `terrain-pebbles.ts`, `terrain-outcrops.ts` and `terrain-erosion-rules.ts`, registered in its `DependencyManager`. They share one procedural rock mesh.

| | **1. Pebbles** (`TerrainPebblesBehaviour`) | **2. Rock outcrops** (`TerrainOutcropsBehaviour`) |
|---|---|---|
| What | small stones scattered on the ground | big rocky hills and crags set into the slopes |
| Size | 0.05 to 0.4 m | 8 to 40 m, clusters of several rocks |
| Where | the layers they suit (gravel, dirt, rock) on gentle or medium slopes | steep ground (slope band, e.g. 25° to 60°) and the layers they suit |
| Built like | the grass: 16 m tiles around the camera, thinning with distance | the grass too: 128 m tiles within `radius` (250 m) of the camera, deterministic |
| Count | many (thousands near the camera) | few (a handful per chunk) |
| Shadows | no (too small, saves the shadow pass) | yes |
| Collision | no | optional trimesh (phase 2b) |

## Shared: `rock-mesh.ts` (pure, tested)

- `rockMesh(seed, detail)` returns `MeshData`:
  - an icosphere (subdivision 1 for pebbles, 2 for boulders);
  - each vertex pushed out by 3D noise at two scales (lumps and chips);
  - squashed in y and flattened at the bottom, so it sits on the ground;
  - normals recomputed with flat-ish smoothing, so the faces read as rock.
- `ROCK_VARIANTS`: a few seeds. Every instance picks one, and each variant is one instanced renderer (the instancing format has one mesh per renderer).
- The material is a `LitMaterial` in grey-brown. The instance's tint (0.5 is neutral) gives each rock a lighter or darker shade, and its width and height stretch it, so the same variant does not repeat.
- Instances: x, y, z, turn | width, height, tint, phase (the engine's 8 floats). Each rock is sunk into the ground by a share of its height (pebbles 30%, boulders 25 to 45%), so it never floats on a slope. Boulders cannot tilt (there is only a turn about y), and sinking them hides that.

## 1. Pebbles: `TerrainPebblesBehaviour` (first to build)

Settings (saved):
- `density`: pebbles per m² where the ground suits them fully (default 1.2).
- `layers`: the layer indices they lie on. The default is the terrain's dirt, gravel and rock layers (found by `ground` kind when added).
- `size`: [min, max] in metres (0.06 to 0.3). Small ones are more common (a power curve).
- `maxSlope`: degrees (default 40), with a fade.
- `radius`: metres around the camera (default 35). `tile` is 16 m. `perFrame` tiles are made per frame.
- `clusters`: 0 is an even spread, 1 is patches (noise), as the grass does with `patches`.
- `colour` (RGB) and `variation` (how much the tint varies).
- `seed`, `water` (none under the water level), and `holdDuringStrokes`.

Placement, per tile and deterministic:
- Jittered candidates are thinned by `biomeCover(..., 'grass')`, so the biomes and the layers apply, by the slope fade and by the clusters noise.
- Far from the camera they thin out as the grass does (`grassFalloff`).
- `EngineQuality` scales the density and the radius the way it does for grass (reusing the grass multipliers, so there is no new quality key yet).
- A tile is made again when its chunk's height, splat or biome version changes (the same key as the grass).

Editor:
- Terrain inspector → Plants tab → a new **Stones** section, with Add / Remove and the sliders above, plus layer chips like the grass's.
- `ObjectInstanciator.addDependency('TerrainPebblesBehaviour', …)` in the editor, so it saves and loads with the scene.
- Shown in the Scene stats (Instances, Triangles) for free.

Tests (pure): the rock mesh (closed, normals, a flat bottom, the same seed giving the same mesh), the tile placement (deterministic, nothing on the wrong layers or steep ground or under water, a lower density only removing some), and save and load.

## 2. Rock outcrops: `TerrainOutcropsBehaviour` (big rocky hills; after pebbles)

The user clarified on 2026-11-29: "rocks" means **big rocky hills and crags**, hill-sized formations set into the slopes, not boulders a few metres across.

- **Size:** 8 to 40 m across (`size`), up to about 0.8 × that tall. Each outcrop is a **cluster** of 3 to 7 rock meshes of different sizes, overlapping and leaning against each other, so it reads as one craggy formation rather than a ball.
- **Mesh:** `rockMesh` at detail 2 to 3 (320 to 1280 triangles), `faceted`, with stronger lumps and chips. Stretched along the slope (width larger than height) and sunk 30 to 50% into the hill, so it looks like the hill's bones showing.
- **Where:**
  - per chunk, deterministic like the trees: a coarse jittered grid (`cell`, default 60 m);
  - a slope band (`slope: [min, max]`, default 18° to 55°) and heights;
  - the layers and biomes it suits (`biomeCover`; a biome could have more or fewer outcrops by its trees value);
  - `density` and a clusters noise, so they come in groups along ridges.
- **Look: matching the terrain.** Draw them with the terrain's own `TerrainShader` in its cave mode (the CAVE define, darkness 0):
  - the walls get the terrain's rock layer, triplanar;
  - flat tops get its dirt or gravel layer;
  - so the outcrop matches the hills around it with no extra textures.
  - The fallback is a plain `LitMaterial` in rock colour.
- **Drawing:** few and large, so each outcrop is one merged mesh (`mergePlaced`, as the trees build theirs) per chunk. They cast shadows. Rebuilt when the chunk's height, splat or biome version changes.
- **Collision:** these are hill-sized, so you walk into them. Phase 2b: an optional trimesh collider per outcrop (with Rapier from the physics work). Off by default at first.
- **Inspector:** Plants tab → ⛰️ Rock outcrops, with density, size min/max, slope band, cell, clusters, sink, seed, layer chips and "Use terrain textures" (on).

## Running outside the editor

Done: the behaviours are in the engine (6.9.0) and registered there, so games load scenes with them. The editor imports them from `omega-game-engine`.

## Decided (2026-11-29)

- Pebbles have no collision and no shadows. Painting them with the brush comes later.

## Status

- **Pebbles: DONE** in the editor: `terrain-rocks/rock-mesh.ts`, `terrain-pebbles.ts` and `register.ts`, plus specs. Plants tab → 🪨 Stones. Checked in a headless browser through a playground bundle: stones only on their layers, sunk into the ground. Default colour 0.36, 0.34, 0.31.
- **Rock outcrops: DONE** (`terrain-rocks/terrain-outcrops.ts` + spec). Plants tab → ⛰️ Rock outcrops. Checked headless: faceted crags on the slopes, terrain rock on the walls and earth on the tops. Known: trees still grow through them (later, let scatter avoid outcrops). Collision is phase 2b, not done.
- **Outcrops near the camera (2026-11-29):** built per chunk over the whole terrain, they made the frame rate drop at once. The user asked for the grass's behaviour (no filling of the whole terrain), so they are now made in 128 m tiles within `radius` (250 m by default, scaled by the quality's grass radius, an inspector "Distance" slider), one tile a frame, and the tiles left behind are dropped. A tile's key is the versions of every chunk under it.
- **Outcrops as instances, painted (2026-11-29):** still slow with merged meshes (13 to 29 ms to make a tile), so every rock is now an instance of 6 long faceted meshes (`outcropMeshes`), one `InstancedMeshRendererBehaviour` each for all the tiles, drawn by `TerrainShader` in cave mode (the engine keeps `INSTANCED` for it). Making a tile is 0.2 ms. Like the grass, they grow only where painted (the engine's new 'rocks' plant channel) unless "Auto-fill" is on (off for new ones); painted places get one outcrop each, whatever the density and slope. Stones paint on the 'stones' channel (auto-fill on by default, as before). Plants tab: the same brush (Draw, Erase, Restore, Auto-fill, Clear) under Stones and Rock outcrops. Default spacing 40 m.
- **Erosion rules: DONE** (`terrain-erosion/terrain-erosion-rules.ts` + spec), see below.

## 3. Erosion rules: `TerrainErosionBehaviour` (done 2026-11-29)

- **Settings, saved:** hydraulic (`drops` per m², `strength`, using the engine's `erode` over every chunk with a brush covering it) and thermal (`thermal` rounds, `talus` angle: earth slides where the ground is steeper).
- **Rules:** a slope band, a height band, layers, biomes, and a `fade` soft edge. The erosion is worked out, then blended into the old heights by the rules' weight, so there are no steps at a rule's edge.
- **When it runs:** "Erode now" (one undo step), `afterGenerate` (the same undo step as Generate), and `onGrow` (on a chunk grown with "Carry on the relief"). On a single chunk, its neighbours are put back exactly and the erosion fades out over 16 m towards them, so the shared borders stay.
- **Inspector:** Sculpt tab → Erosion rules section.
- **Cost:** about 0.25 s per 128-resolution chunk at the defaults (headless, swiftshader CPU). Large terrains take seconds; the button shows "Eroding…".
- **Known:** drops that end while still carrying earth lose it (net about −0.7 m on the playground terrain at the defaults). This is the engine's `erode`. Later, drops could deposit what they carry when they stop.

