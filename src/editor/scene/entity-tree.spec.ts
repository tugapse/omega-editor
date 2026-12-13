import { placeAfter, topLevel, uniqueEntityName } from './entity-tree';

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

describe('placeAfter', () => {
  const a = { name: 'a' } as never;
  const b = { name: 'b' } as never;
  const c = { name: 'c' } as never;

  it('moves the entity right after the anchor', () => {
    const objects = [a, b, c];
    placeAfter(objects, c, a);
    expect(objects).toEqual([a, c, b]);
  });

  it('leaves the order alone when either is missing', () => {
    const objects = [a, b];
    placeAfter(objects, c, a);
    expect(objects).toEqual([a, b]);
  });
});

describe('topLevel', () => {
  it('drops the entities that are under another one of the list', () => {
    const parent = { transform: { parent: null } } as never as import('omega-game-engine').SceneEntity;
    const child = { transform: { parent: parent.transform } } as never as import('omega-game-engine').SceneEntity;
    const other = { transform: { parent: null } } as never as import('omega-game-engine').SceneEntity;
    expect(topLevel([child, parent, other, parent])).toEqual([parent, other]);
  });
});
