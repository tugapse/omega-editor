import { uniqueEntityName } from './entity-tree';

describe('uniqueEntityName', () => {
  it('keeps a free name', () => {
    expect(uniqueEntityName(['Tree'], 'Rock')).toBe('Rock');
  });

  it('numbers a taken name', () => {
    expect(uniqueEntityName(['Tree'], 'Tree')).toBe('Tree (1)');
    expect(uniqueEntityName(['Tree', 'Tree (1)'], 'Tree')).toBe('Tree (2)');
  });

  it('counts on from the stem of a numbered name', () => {
    expect(uniqueEntityName(['Tree', 'Tree (1)', 'Tree (2)'], 'Tree (1)')).toBe('Tree (3)');
  });
});
