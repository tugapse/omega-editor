import { TerrainGrid } from 'omega-game-engine';
import { ReliefMask } from 'src/editor/terrain/relief/relief-mask';

/** A 2 × 1 grid of 32 m chunks, 16 cells a side. */
function grid(): TerrainGrid {
  const g = new TerrainGrid({ resolution: 16, size: 32, heightRange: [-64, 192], splatResolution: 16 });
  g.add(0, 0);
  g.add(1, 0);
  return g;
}

const brush = { radius: 10, strength: 1, hardness: 0.5 };

describe('relief-mask', () => {
  it('starts empty and reads 0 everywhere', () => {
    const g = grid(), m = new ReliefMask(16);
    expect(m.isPainted()).toBeFalse();
    expect(m.at(g, 10, 10)).toBe(0);
    expect(m.atVertex(0, 0, 0)).toBe(0);
  });

  it('eases its falloff from the hard core to the edge', () => {
    expect(ReliefMask.falloff(0, 10, 0.5)).toBe(1);
    expect(ReliefMask.falloff(5, 10, 0.5)).toBe(1);
    expect(ReliefMask.falloff(7.5, 10, 0.5)).toBeCloseTo(0.5, 5);
    expect(ReliefMask.falloff(10, 10, 0.5)).toBe(0);
  });

  it('paints towards 1 under the brush, nothing outside it', () => {
    const g = grid(), m = new ReliefMask(16);
    for (let k = 0; k < 20; k++) m.paint(g, 16, 16, brush, 0.1);
    expect(m.at(g, 16, 16)).toBeGreaterThan(0.99);
    expect(m.at(g, 16, 16 + 12)).toBe(0);
    expect(m.isPainted()).toBeTrue();
    // The second chunk was never reached.
    expect(m.chunks.has('1,0')).toBeFalse();
  });

  it('gives a shared border vertex the same weight in both chunks', () => {
    const g = grid(), m = new ReliefMask(16);
    m.paint(g, 32, 16, brush, 0.05);
    const side = m.side, j = 8;
    const right = m.atVertex(0, 0, j * side + (side - 1));
    const left = m.atVertex(1, 0, j * side);
    expect(right).toBeGreaterThan(0);
    expect(left).toBeCloseTo(right, 6);
  });

  it('erases, inverts and clears', () => {
    const g = grid(), m = new ReliefMask(16);
    for (let k = 0; k < 20; k++) m.paint(g, 16, 16, brush, 0.1);
    for (let k = 0; k < 20; k++) m.paint(g, 16, 16, brush, 0.1, true);
    expect(m.at(g, 16, 16)).toBeLessThan(0.01);
    m.invert();
    expect(m.at(g, 50, 16)).toBe(1);
    // Painting an inverted mask still means "act here".
    for (let k = 0; k < 20; k++) m.paint(g, 50, 16, brush, 0.1, true);
    expect(m.at(g, 50, 16)).toBeLessThan(0.01);
    m.clear();
    expect(m.inverted).toBeFalse();
    expect(m.isPainted()).toBeFalse();
  });

  it('drops the paint when the grid resolution changes', () => {
    const g = grid(), m = new ReliefMask(16);
    m.paint(g, 16, 16, brush, 0.1);
    m.fit(16);
    expect(m.isPainted()).toBeTrue();
    m.side = 5;
    m.fit(16);
    expect(m.side).toBe(17);
    expect(m.isPainted()).toBeFalse();
  });
});
