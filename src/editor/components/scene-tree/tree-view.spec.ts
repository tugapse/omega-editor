import { TreeNode } from './scene-node';
import { filterTree, idsBetween, listedNodes } from './tree-view';

const node = (id: string, children?: TreeNode<string>[]): TreeNode<string> => ({ id, name: id, icon: '', object: id, children });

describe('tree view', () => {
  const tree = [node('a', [node('a1'), node('a2', [node('deep')])]), node('b')];

  it('lists the open nodes top to bottom with their parents', () => {
    const listed = listedNodes(tree, (n) => n.id === 'a2');
    expect(listed.map((l) => l.node.id)).toEqual(['a', 'a1', 'a2', 'b']);
    expect(listed[1].parentId).toBe('a');
    expect(listed[3].parentId).toBeNull();
  });

  it('keeps the matches and the nodes above them', () => {
    const filtered = filterTree(tree, 'DEE');
    expect(filtered.map((n) => n.id)).toEqual(['a']);
    expect(filtered[0].children!.map((n) => n.id)).toEqual(['a2']);
    expect(filtered[0].children![0].children!.map((n) => n.id)).toEqual(['deep']);
    expect(filterTree(tree, '  ')).toBe(tree);
  });

  it('gives the ids between two listed nodes in either direction', () => {
    const listed = listedNodes(tree, () => false);
    expect(idsBetween(listed, 'deep', 'a1')).toEqual(['a1', 'a2', 'deep']);
    expect(idsBetween(listed, 'a', 'missing')).toEqual([]);
  });
});
