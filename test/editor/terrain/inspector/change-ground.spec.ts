import { MEASURE_GRID_METRES, TerrainLayers } from 'omega-game-engine';
import { GROUND_NAMES, TerrainLabels } from 'src/editor/terrain/inspector/terrain-labels';

describe('Another ground for a terrain layer', () => {
  it('takes the grid away with its name and its tiling, and brings them', () => {
    const layer = TerrainLayers.make(GROUND_NAMES.grid, 'grid', { tiling: MEASURE_GRID_METRES });
    TerrainLabels.changeGround(layer, 'grass');
    expect([layer.ground, layer.name, layer.tiling]).toEqual(['grass', GROUND_NAMES.grass, 6]);
    TerrainLabels.changeGround(layer, 'grid');
    expect([layer.ground, layer.name, layer.tiling]).toEqual(['grid', GROUND_NAMES.grid, MEASURE_GRID_METRES]);
  });

  it('keeps a name and a tiling the user gave', () => {
    const layer = TerrainLayers.make('Meadow', 'grass', { tiling: 9 });
    TerrainLabels.changeGround(layer, 'dirt');
    expect([layer.name, layer.tiling]).toEqual(['Meadow', 9]);
  });

  it('takes the depth of the new ground, but keeps one set by hand', () => {
    const made = TerrainLayers.make('Path', 'dirt'), own = TerrainLayers.make('Path', 'dirt', { depth: 0.2 });
    TerrainLabels.changeGround(made, 'cobble');
    TerrainLabels.changeGround(own, 'cobble');
    expect([made.depth, own.depth]).toEqual([TerrainLayers.depthOf('cobble'), 0.2]);
  });
});
