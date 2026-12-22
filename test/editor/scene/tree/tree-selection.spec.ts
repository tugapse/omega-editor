import { TreeSelection } from 'src/editor/scene/tree/tree-selection';

/**
 * @description Tests the TreeSelection class functionality, verifying selection logic,
 * range selection, and filtering of existing selections.
 * @module TreeSelection.spec
 */
describe('TreeSelection', () => {
  /**
   * @description Tests the sequence of selecting a single item, toggling another,
   * and then toggling the primary item back off.
   * @test
   */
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

  /**
   * @description Tests the functionality of selecting a continuous range of items,
   * starting from an anchor point and ending at a specified point.
   * @test
   */
  it('selects a range from the anchor', () => {
    const s = new TreeSelection();
    s.only('a');
    s.range(['a', 'b', 'c'], 'c');
    expect(s.list()).toEqual(['a', 'b', 'c']);
    expect(s.anchor).toBe('a');
    expect(s.primary).toBe('c');
  });

  /**
   * @description Tests that the TreeSelection correctly removes items from its list
   * if they do not satisfy the provided filtering condition.
   * @test
   */
  it('forgets ids that are gone', () => {
    const s = new TreeSelection();
    s.only('a');
    s.toggle('b');
    s.keepOnly((id) => id === 'a');
    expect(s.list()).toEqual(['a']);
    expect(s.primary).toBe('a');
  });
});