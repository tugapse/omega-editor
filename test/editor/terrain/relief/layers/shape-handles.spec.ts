import { BandShape, BlobShape, PathShape } from 'src/editor/terrain/relief/layers/layer-types';
import { PaintedMap } from 'src/editor/terrain/relief/layers/painted-map';
import { ShapeHandles } from 'src/editor/terrain/relief/layers/shape-handles';

const blob: BlobShape = { kind: 'blob', x: 0.5, z: 0.5, radius: 0.2, edge: 0.05, aspect: 0.5, rotation: 0, roughness: 0, seed: 1 };
const band: BandShape = { kind: 'band', edge: 'far', full: 0.1, reach: 0.3, from: 0, to: 1, fade: 0, wobble: 0, wobbleScale: 0.1, seed: 1 };

describe('shape handles', () => {
  it('places a blob\'s handles on its axes', () => {
    const h = Object.fromEntries(ShapeHandles.of(blob).map((x) => [x.id, [x.u, x.v]]));
    expect(h['center']).toEqual([0.5, 0.5]);
    expect(h['radius'][0]).toBeCloseTo(0.7, 6);
    expect(h['edge'][0]).toBeCloseTo(0.65, 6);
    expect(h['aspect'][1]).toBeCloseTo(0.6, 6);
  });

  it('drags a blob: centre moves it, radius sizes and turns it, edge and aspect follow their handle', () => {
    expect(ShapeHandles.drag(blob, 'center', 0.3, 0.4)).toEqual({ x: 0.3, z: 0.4 });
    const r = ShapeHandles.drag(blob, 'radius', 0.5, 0.8) as Partial<BlobShape>;
    expect(r.radius).toBeCloseTo(0.3, 6);
    expect(r.rotation).toBe(90);
    expect((ShapeHandles.drag(blob, 'edge', 0.62, 0.5) as Partial<BlobShape>).edge).toBeCloseTo(0.08, 6);
    expect((ShapeHandles.drag(blob, 'aspect', 0.5, 0.65) as Partial<BlobShape>).aspect).toBeCloseTo(0.75, 6);
  });

  it('drags a band\'s lines by their distance from its edge, full never past reach', () => {
    const h = Object.fromEntries(ShapeHandles.of(band).map((x) => [x.id, x.v]));
    expect(h['full']).toBeCloseTo(0.9, 6);
    expect(h['reach']).toBeCloseTo(0.7, 6);
    expect((ShapeHandles.drag(band, 'reach', 0.5, 0.5) as Partial<BandShape>).reach).toBeCloseTo(0.5, 6);
    expect((ShapeHandles.drag(band, 'full', 0.5, 0.5) as Partial<BandShape>).full).toBeCloseTo(0.3, 6);
  });

  it('drags a path point and keeps drags inside the terrain', () => {
    const path: PathShape = { kind: 'path', points: [[0, 0], [1, 1]], width: 0.01, edge: 0.01, wobble: 0, seed: 1 };
    expect(ShapeHandles.drag(path, 'p1', 1.4, -0.2)).toEqual({ points: [[0, 0], [1, 0]] });
    expect(ShapeHandles.drag(path, 'p7', 0.5, 0.5)).toEqual({});
  });

  it('adds path points between the nearest two, or past an end', () => {
    const pts: [number, number][] = [[0.1, 0.5], [0.5, 0.5], [0.9, 0.5]];
    expect(ShapeHandles.insertPathPoint(pts, 0.3, 0.55)).toEqual([[0.1, 0.5], [0.3, 0.55], [0.5, 0.5], [0.9, 0.5]]);
    expect(ShapeHandles.insertPathPoint(pts, 0.95, 0.5)[3]).toEqual([0.95, 0.5]);
    expect(ShapeHandles.insertPathPoint(pts, 0.02, 0.5)[0]).toEqual([0.02, 0.5]);
  });

  it('outlines blobs with two rings and bands with two lines', () => {
    expect(ShapeHandles.outline(blob).map((l) => l.soft)).toEqual([false, true]);
    expect(ShapeHandles.outline(band).length).toBe(2);
    expect(ShapeHandles.outline({ kind: 'whole' })).toEqual([]);
  });
});

describe('painted maps', () => {
  it('paints toward full under the brush and erases back', () => {
    const map = new Uint8Array(11 * 11);
    const stroke = { u: 0.5, v: 0.5, ru: 0.2, rv: 0.2, hardness: 0.5, rate: 1, erase: false };
    expect(PaintedMap.paint(map, 11, stroke)).toBeTrue();
    expect(map[5 * 11 + 5]).toBe(255);
    expect(map[0]).toBe(0);
    PaintedMap.paint(map, 11, { ...stroke, erase: true });
    expect(map[5 * 11 + 5]).toBe(0);
  });
});
