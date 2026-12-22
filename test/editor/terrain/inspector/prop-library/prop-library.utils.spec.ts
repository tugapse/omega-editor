import { BUILTIN_CHOICES, PropLibrary } from 'src/editor/terrain/inspector/prop-library/prop-library.utils';

describe('prop library utils', () => {
  it('starts an entry with the first project prop, else the built-in look', () => {
    expect(PropLibrary.newEntry('stone', 'asset://9').asset).toBe('asset://9');
    expect(PropLibrary.newEntry('tree').asset).toBe(BUILTIN_CHOICES.tree[0].asset);
    expect(PropLibrary.newEntry('grass')).toEqual({ asset: 'builtin:grass', weight: 1, layers: [], size: [0.7, 1.3], enabled: true });
  });

  it('changes one entry into a copy and can drop optional limits', () => {
    const entries = [PropLibrary.newEntry('tree'), { ...PropLibrary.newEntry('tree'), slope: 30, heights: [0, 10] as [number, number] }];
    const next = PropLibrary.update(entries, 1, { slope: undefined, heights: undefined, weight: 2 });
    expect(next[0]).toBe(entries[0]);
    expect(next[1]).toEqual({ asset: 'builtin:broadleaf', weight: 2, layers: [], size: [0.8, 1.2], enabled: true });
    expect(entries[1].slope).toBe(30);
    expect(PropLibrary.remove(next, 0)).toEqual([next[1]]);
  });

  it('toggles layers in order and keeps size ends from crossing', () => {
    expect(PropLibrary.toggleLayer([0, 3], 1)).toEqual([0, 1, 3]);
    expect(PropLibrary.toggleLayer([0, 3], 3)).toEqual([0]);
    expect(PropLibrary.setSizeEnd([0.5, 1], 0, 2)).toEqual([2, 2]);
    expect(PropLibrary.setSizeEnd([0.5, 1], 1, 0.2)).toEqual([0.2, 0.2]);
  });

  it('lists the built-ins, the project props and a missing current one', () => {
    const props = [{ asset: 'asset://1', label: 'Props/Oak' }];
    expect(PropLibrary.choices('tree', props, 'asset://1', '?').map((c) => c.asset)).toEqual(['builtin:broadleaf', 'builtin:pine', 'asset://1']);
    expect(PropLibrary.choices('rock', props, 'asset://7', '?').at(-1)).toEqual({ asset: 'asset://7', label: '?' });
  });
});
