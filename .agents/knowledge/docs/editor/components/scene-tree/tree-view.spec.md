# Tree View Spec (`editor/components/scene-tree/tree-view.spec.ts`)

This file contains unit tests defining the expected behavior for tree traversal utilities like `listedNodes`, `filterTree`, and `idsBetween` used within the scene tree component.

## Look here to
- verify the expected order of nodes when listing them top to bottom with parents (`listedNodes`)
- confirm that `filterTree` correctly keeps matching nodes and all their ancestors
- check the behavior of `filterTree` when the search term is empty or whitespace
- test the functionality of `idsBetween` for retrieving node IDs between two specified points in the tree structure

## Not here
- The definition of a `TreeNode` structure: defined in `./scene-node`.
- The implementation logic for tree traversal: defined in `./tree-view`.

## How it works
### Testing listedNodes
1. A sample tree structure is initialized using the `node` helper function.
2. `listedNodes(tree, predicate)` is called, where the predicate targets a specific node (e.g., one with ID 'a2').
3. Assertions verify the resulting list order and the `parentId` property for each listed node.

### Testing filterTree
1. `filterTree(tree, searchString)` is called with a specific substring (e.g., 'DEE').
2. Assertions verify that the returned tree structure contains only the matching nodes and their necessary ancestors.
3. A test case verifies that passing an empty search string returns the original tree structure.

### Testing idsBetween
1. `listedNodes(tree, () => false)` is called to get a full list of all nodes.
2. `idsBetween(listed, startId, endId)` is called to find IDs between two points.
3. Assertions verify the returned array of IDs matches the expected sequence, including a fallback check for a non-existent end ID.

## Changing it
### Adjusting `listedNodes` expectations
1. Modify the predicate function passed to `listedNodes` in the test case.
2. Update the expected array of IDs and parent IDs in the assertions to match the new selection criteria.

### Modifying `filterTree` behavior
1. Change the search string passed to `filterTree` in the test case.
2. Update the expected structure assertions to reflect which nodes should be retained based on the new search term.

## Contracts & pitfalls
- The test relies on the `node` helper function correctly constructing `TreeNode` objects with `id`, `name`, and `object` properties.
- The `idsBetween` function assumes the input list (`listed`) is ordered correctly by depth/parentage for its logic to hold.

## Configuration
No configuration.
