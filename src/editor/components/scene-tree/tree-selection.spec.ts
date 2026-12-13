import { TreeSelection } from './tree-selection';

describe('TreeSelection', () => {
  it('selects one, then adds and takes out with toggle', () => {
    const s = new TreeSelection();
    s.only('a');
    s.toggle('b');
    expect(s.list()).toEqual(['a', 'b']);
    expect(s.primary).toBe('b');
    s.toggle('b');
    expect(s.list()).toEqual(['a']);
    expect(s.primary).toBe('a');
  });

  it('selects a range from the anchor', () => {
    const s = new TreeSelection();
    s.only('a');
    s.range(['a', 'b', 'c'], 'c');
    expect(s.list()).toEqual(['a', 'b', 'c']);
    expect(s.anchor).toBe('a');
    expect(s.primary).toBe('c');
  });

  it('forgets ids that are gone', () => {
    const s = new TreeSelection();
    s.only('a');
    s.toggle('b');
    s.keepOnly((id) => id === 'a');
    expect(s.list()).toEqual(['a']);
    expect(s.primary).toBe('a');
  });
});
