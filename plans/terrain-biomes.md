# Terrain biomes

Started on 2026-11-29. The user asked for this; the details below were left to Claude ("o resto decide").

## Goal

A **base layer of altitude** under the relief: a very low-frequency noise (kilometres across) gives every point of the world a base value from 0 (low) to 1 (high). That value picks the **biome**, and the biome decides three things there:

1. **Shape**: none. The user corrected this three times on 2026-11-29. The final rule: a separate **height noise** (Region size `scale`, Noise height `height`, `offset`) is ADDED to the generator's relief, never clamped, and the biomes only READ it (0 to 1) to choose where they are. Biomes and per-chunk biomes never change the height.
2. **Textures**: which of the material's layers the rules may place.
3. **Plants**: tree and grass density (the species and grass already follow the layers).

Biomes blend into each other smoothly, with no steps and no seams between chunks. Everything is computed from world (x, z), so a chunk grown later falls into the right biome.

**Per-chunk biome** (the user's follow-up): a chunk can be given a fixed biome. It fills that chunk and fades into the neighbouring chunks over `spread` metres, over whatever the noise gives there.

## Engine (`omega-game-engine`)

- `terrain/terrain-biomes.ts` (new, pure):
  - `TerrainBiome`: name, `upTo` (where it ends on the base, 0 to 1), `layers?` (layer indices; absent means all), `trees`, `grass` (0 to 1), and `color` for editors.
  - `BiomeOptions`: `scale` (m, horizontal only), `height`/`offset` (what the base noise adds, in m), `blend` (fade width on the base), `spread` (m a chunk's own biome reaches), `biomes` (up to 4).
  - `baseAltitude`, `biomeWeightsFromBase` (smoothstep bands that sum to 1), `BiomeOverride` (rect + biome) and the mix with overrides.
- `ReliefFieldOptions.biomes?`. The new `reliefField(options, area, image, overrides)` returns `{ height, biomes }`, and `heightField` is its `.height`. With biomes:
  - height = relief + offset + softNoise·height. The biome weights come from clamp(softNoise + 0.5). With height and offset at 0, it is exactly the relief.
  - warp and island still apply.
  - A heightmap image still gives the height, while the biomes still give textures and plants.
- `TerrainChunkData`:
  - `biome` (−1 for auto, saved as `SavedTerrainChunk.biome`).
  - `biomeMap`: 17×17 RGBA8 weights, derived and not saved.
  - `biomeVersion`.
- `TerrainBehaviour`:
  - `refreshBiomes()` (in update/sync, keyed by a signature) fills the maps from `relief.biomes` and the chunk overrides, and sets `material.biomeLayers`.
  - `setChunkBiome`, `biomeWeightsAt`, `plantDensityAt`.
  - `layerWeightsAt` applies the biome masks.
- Shader: `u_biomeMap` (unit 11) and `u_layerBiome[8]` (a vec4 mask per layer). `ruleCover` × dot(weights, mask). `terrainAutoWeights` mirrors it.
- Trees and grass: the cover × `plantDensityAt`, and the keys include `biomeVersion`.

## Editor

- `terrain-generator.ts`:
  - `BiomeSettings` with defaults: Lowlands (plains), Hills, Mountains, Peaks.
  - A preview tinted by biome.
- Generate tab, a "Biomes" section:
  - an on/off toggle;
  - base fields (region size, low, high, blend, spread);
  - per biome: name, colour, "up to", trees, grass and layer chips;
  - add and remove (up to 4).
- Chunks tab: a "Biome" mode where a click on a chunk sets its biome (Auto or one of them). The textures and plants follow at once; the height never changes.

## Not now

- Painting biomes with a brush at a finer grain than chunks.
- Grass kinds per biome.
- More than 4 biomes.
