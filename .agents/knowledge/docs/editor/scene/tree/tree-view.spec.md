# TreeView Spec (`editor/scene/tree/tree-view.spec.ts`)

This file contains unit tests verifying the core traversal and filtering utilities (`TreeView.listed`, `TreeView.filter`, `TreeView.between`) for tree structures.

## Look here to
- verify the expected output order and parent relationships when using `TreeView.listed`
- test how `TreeView.filter` retains ancestors when a match is found within the tree
- confirm that `TreeView.between` correctly identifies nodes between two specified IDs in traversal order
- check the behavior of `TreeView.filter` when the search term is empty or whitespace

## Not here
- The definition of a `TreeNode` structure (though used in tests)
- The implementation logic for `TreeView.listed`, `TreeView.filter`, or `TreeView.between` (these are tested here)

## How it works
### Testing `TreeView.listed`
1. The test initializes a sample tree structure.
2. `TreeView.listed` is called with the tree and a predicate function (e.g., checking for node 'a2').
3. The resulting list is asserted to contain nodes in top-to-bottom order, and the `parentId` property of specific nodes is verified against the expected parent ID.

### Testing `TreeView.filter`
1. The test initializes a sample tree structure.
2. `TreeView.filter` is called with the tree and a search string (e.g., 'DEE').
3. The resulting filtered tree structure is asserted to contain only the matching node and all its necessary ancestors, and the test verifies the structure of the resulting children.

### Testing `TreeView.between`
1. The test first calls `TreeView.listed` with a predicate that always returns false to get a full traversal list.
2. `TreeView.between` is called with this traversal list and two target node IDs ('deep' and 'a1').
3. The resulting array of IDs is asserted to contain the sequence of nodes between the two specified IDs.

## Changing it
### Modifying the test data structure
1. Update the `tree` variable initialization within the `describe('tree view', ...)` block to reflect the new tree structure.
2. Update the expected assertions in the `it` blocks to match the new traversal paths and node relationships.

## Contracts & pitfalls
- The tests rely on the `TreeNode` structure having `id`, `name`, `icon`, `object`, and optional `children`.
- `TreeView.listed` assumes the predicate function correctly identifies the target node(s) for traversal.
- `TreeView.filter` assumes the search string logic correctly handles empty or whitespace inputs (as tested by `TreeView.filter(tree, '  ')`).

## Configuration
No configuration.
