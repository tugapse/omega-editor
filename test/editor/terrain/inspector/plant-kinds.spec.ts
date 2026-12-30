import { PropEntries } from 'omega-game-engine';
import { PlantKinds, PlantSource } from '@editor/terrain/inspector/components/shared/terrain-plant-kinds/plant-kinds';

const entry = (asset: string, enabled = true) => PropEntries.create(asset, { enabled });

describe('What a plant brush can draw by itself', () => {
  it('is what the library grows now', () => {
    const source: PlantSource = { entries: [entry('a'), entry('b', false), entry('c')], kinds: [{ name: 'Meadow' }] };
    expect(PlantKinds.of('grass', source).map((k) => k.asset)).toEqual(['a', 'c']);
    expect(PlantKinds.of('grass', { ...source, entries: [] }).map((k) => k.name)).toEqual(['Meadow']);
    expect(PlantKinds.of('trees', { entries: [] })).toEqual([]);
    expect(PlantKinds.of('trees', undefined)).toEqual([]);
  });

  it('gets a mark of its own the first time, and keeps it', () => {
    const source: PlantSource = { entries: [entry('a'), entry('b', false), entry('c')] }, before = source.entries;
    expect(PlantKinds.markOf(source, 1)).toBe(1);
    expect(source.entries).not.toBe(before);
    expect(source.entries.map((e) => e.mark)).toEqual([undefined, undefined, 1]);
    expect(PlantKinds.markOf(source, 0)).toBe(2);
    expect(PlantKinds.markOf(source, 1)).toBe(1);
  });

  it('marks kinds of grass where there is no library', () => {
    const source: PlantSource = { entries: [], kinds: [{ name: 'Meadow' }, { name: 'Lawn' }] };
    expect(PlantKinds.markOf(source, 1)).toBe(1);
    expect(source.kinds!.map((k) => k.mark)).toEqual([undefined, 1]);
    expect(PlantKinds.markOf(source, 5)).toBe(0);
  });
});
