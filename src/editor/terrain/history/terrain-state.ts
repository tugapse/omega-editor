import { TerrainBehaviour, TerrainChunkData, TerrainGrid, TerrainLayer } from 'omega-game-engine';
import { LivePatch } from '@editor/scene/history/live-patch';

/** The ground a terrain stands on: the chunks themselves, as strokes keep what changes inside them. */
export interface TerrainGround {
  grid: TerrainGrid;
  chunks: TerrainChunkData[];
  /** The biome given to each chunk. */
  biomes: number[];
  /** Only for ground that is replaced: a cave made by hand has a stroke. */
  caves: TerrainBehaviour['caves'];
}

/** What its inspector sets, without the ground: a terrain saved whole is too much to read at each press. */
type TerrainSettingsState = Pick<TerrainBehaviour, 'active' | 'castShadows' | 'colliders' | 'friction' | 'caveSpacing' | 'lodDistances' | 'relief'> & {
  material: { layers: TerrainLayer[]; heightBlend: number; macroVariation: number; triplanar: boolean; parallax: boolean };
};

const PLAIN = ['active', 'castShadows', 'colliders', 'friction', 'caveSpacing', 'lodDistances'] as const;

/** Reading a terrain to tell what an edit changed, and putting it back. */
export class TerrainStates {
  static settings(terrain: TerrainBehaviour): TerrainSettingsState {
    const { active, castShadows, colliders, friction, caveSpacing, lodDistances, relief, material } = terrain;
    const { layers, heightBlend, macroVariation, triplanar, parallax } = material;
    return { active, castShadows, colliders, friction, caveSpacing, lodDistances, relief, material: { layers, heightBlend, macroVariation, triplanar, parallax } };
  }

  static ground(terrain: TerrainBehaviour): TerrainGround {
    const { grid, caves } = terrain, chunks = grid.all();
    return { grid, chunks, biomes: chunks.map((c) => c.biome), caves };
  }

  static sameGround(a: TerrainGround | null, b: TerrainGround | null): boolean {
    if (!a || !b) return a === b;
    const inB = new Map(b.chunks.map((c, i) => [c, b.biomes[i]]));
    return a.grid === b.grid && a.chunks.length === b.chunks.length && a.chunks.every((c, i) => inB.get(c) === a.biomes[i]);
  }

  static restore(terrain: TerrainBehaviour, wanted: TerrainSettingsState, ground: TerrainGround): void {
    for (const key of PLAIN) (terrain as unknown as Record<string, unknown>)[key] = wanted[key];
    if (!LivePatch.same(terrain.relief, wanted.relief)) terrain.relief = wanted.relief ?? null;
    TerrainStates.restoreMaterial(terrain, wanted.material);
    if (!TerrainStates.sameGround(TerrainStates.ground(terrain), ground)) TerrainStates.restoreGround(terrain, ground);
  }

  private static restoreMaterial(terrain: TerrainBehaviour, wanted: TerrainSettingsState['material']): void {
    const { material } = terrain, pictures = (layers: TerrainLayer[]) => layers.map((l) => [l.ground, l.albedoUri, l.normalUri]);
    const textures = !LivePatch.same(pictures(material.layers), pictures(wanted.layers));
    const recompile = material.triplanar !== wanted.triplanar;
    Object.assign(material, wanted);
    material.changed(textures);
    if (recompile) terrain.recompile();
  }

  private static restoreGround(terrain: TerrainBehaviour, { grid, chunks, biomes, caves }: TerrainGround): void {
    const replaced = terrain.grid !== grid;
    for (const c of grid.all()) if (!chunks.includes(c)) grid.remove(c.cx, c.cz);
    // One chunk may stand where another did: the one that goes leaves the scene first.
    if (!replaced) terrain.sync();
    for (const c of chunks) if (grid.get(c.cx, c.cz) !== c) grid.put(c);
    chunks.forEach((c, i) => {
      c.biome = biomes[i];
      // The slopes along a border depend on the chunk at its other side.
      c.heightVersion++;
    });
    if (!replaced) return terrain.sync();
    terrain.replaceGrid(grid);
    terrain.caves = caves;
  }
}
