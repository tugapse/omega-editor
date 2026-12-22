import { TreeNode } from 'src/editor/scene/tree/scene-node';
import { TreeView } from 'src/editor/scene/tree/tree-view';

/**
 * @typedef {object} TreeNode
 * @property {string} id - Unique identifier for the node.
 * @property {string} name - Display name of the node.
 * @property {string} icon - Icon associated with the node.
 * @property {string} object - Identifier for the underlying object.
 * @property {TreeNode<string>[]} [children] - Array of child nodes.
 */

/**
 * Creates a new TreeNode instance.
 * @param {string} id - The unique ID of the node.
 * @param {TreeNode<string>[]} [children] - Optional array of child nodes.
 * @returns {TreeNode<string>} The newly created node.
 */
const node = (id: string, children?: TreeNode<string>[]): TreeNode<string> => ({ id, name: id, icon: '', object: id, children });

/**
 * @description Tests the functionality of the tree view utilities (TreeView.listed, TreeView.filter, TreeView.between).
 * @type {void}
 */
describe('tree view', () => {
  const tree = [node('a', [node('a1'), node('a2', [node('deep')])]), node('b')];

  /**
   * @description Tests that TreeView.listed correctly lists nodes top to bottom along with their parent IDs.
   * @type {void}
   */
  it('lists the open nodes top to bottom with their parents', () => {
    const listed = TreeView.listed(tree, (n) => n.id === 'a2');
    expect(listed.map((l) => l.node.id)).toEqual(['a', 'a1', 'a2', 'b']);
    expect(listed[1].parentId).toBe('a');
    expect(listed[3].parentId).toBeNull();
  });

  /**
   * @description Tests that TreeView.filter correctly keeps matching nodes and all their ancestors.
   * @type {void}
   */
  it('keeps the matches and the nodes above them', () => {
    const filtered = TreeView.filter(tree, 'DEE');
    expect(filtered.map((n) => n.id)).toEqual(['a']);
    expect(filtered[0].children!.map((n) => n.id)).toEqual(['a2']);
    expect(filtered[0].children![0].children!.map((n) => n.id)).toEqual(['deep']);
    expect(TreeView.filter(tree, '  ')).toBe(tree);
  });

  /**
   * @description Tests that TreeView.between correctly finds all node IDs between two specified nodes in the traversal order.
   * @type {void}
   */
  it('gives the ids between two listed nodes in either direction', () => {
    const listed = TreeView.listed(tree, () => false);
    expect(TreeView.between(listed, 'deep', 'a1')).toEqual(['a1', 'a2', 'deep']);
    expect(TreeView.between(listed, 'a', 'missing')).toEqual([]);
  });
});