import { SceneEntity, TerrainBehaviour } from 'omega-game-engine';
import { placeBeside, placeNewTerrain, snapPosition, stitchTerrain } from './terrain-snap';

const box = (x0: number, z0: number, x1: number, z1: number) => ({ x0, z0, x1, z1 });
const gl = {} as WebGL2RenderingContext;

function terrainEntity(name: string, x: number, height: (x: number) => number): SceneEntity {
  const e = SceneEntity.instanciate(name);
  const t = new TerrainBehaviour(gl, { resolution: 16, size: 64, heightRange: [-64, 192], splatResolution: 16 });
  const c = t.grid.add(0, 0);
  for (let j = 0; j <= 16; j++) for (let i = 0; i <= 16; i++) c.heights[j * 17 + i] = height(i * 4);
  e.addBehaviour(t);
  e.transform.setLocalPosition(x, 0, 0);
  e.transform.updateMatrices();
  return e;
}

describe('terrain-snap', () => {
  it('places a terrain east of the one reaching furthest east', () => {
    const spot = placeBeside(box(0, 0, 64, 64), [box(0, 0, 128, 128), box(-200, 50, -72, 178)]);
    expect([spot.x, spot.z, spot.beside]).toEqual([128, 0, 0]);
  });

  it('snaps an edge onto a nearby edge, each axis on its own', () => {
    const s = snapPosition(box(0, 0, 64, 64), { x: 131, z: 5 }, [box(0, 0, 128, 128)], 8);
    expect([s.x, s.z, s.snapped]).toEqual([128, 0, true]);
  });

  it('leaves far terrains alone', () => {
    const s = snapPosition(box(0, 0, 64, 64), { x: 300, z: 300 }, [box(0, 0, 128, 128)], 8);
    expect([s.x, s.z, s.snapped]).toEqual([300, 300, false]);
  });

  it('meets the neighbour at the shared edge and fades further in', () => {
    const hill = terrainEntity('A', 0, (x) => x);             // rises to 64 at its east edge
    const flat = terrainEntity('B', 64, () => 0);
    const tb = flat.getBehaviour(TerrainBehaviour)!;
    expect(stitchTerrain(tb, [hill.getBehaviour(TerrainBehaviour)!])).toBeTrue();
    const h = tb.grid.get(0, 0)!.heights;
    expect(h[0]).toBeCloseTo(64, 0);                          // on the edge
    expect(h[16]).toBe(0);                                     // the far side is untouched
    expect(h[2]).toBeGreaterThan(0);
    expect(h[2]).toBeLessThan(64);
    expect(tb.history.canUndo).toBeTrue();
  });

  it('puts a new terrain against the others and stitches it', () => {
    const hill = terrainEntity('A', 0, (x) => x);
    const fresh = terrainEntity('B', 0, () => 0);
    placeNewTerrain(fresh, [hill]);
    expect(fresh.transform.worldPosition[0]).toBe(64);
    expect(fresh.getBehaviour(TerrainBehaviour)!.grid.get(0, 0)!.heights[0]).toBeCloseTo(64, 0);
  });
});
