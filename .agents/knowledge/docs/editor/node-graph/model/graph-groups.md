# Graph Groups Model (`src/editor/node-graph/model/graph-groups.ts`)

This file provides pure utility functions for managing and manipulating groups of nodes within a node graph structure.

## Look here to
- How to remove a group from a graph without affecting the nodes inside it?
- What is the maximum length allowed for a group title?
- How do I move a set of nodes into a new group, ensuring they are removed from old groups?
- Where can I find the group a specific node belongs to?
- How is a group title sanitized before being applied?

## Not here
- The definition of `NodeGraph` or `GraphGroup` structures ([./graph-types.md](/src/editor/node-graph/model/graph-types.md)).
- The mechanism for generating unique IDs ([./fresh-id.ts](/src/editor/node-graph/model/fresh-id.ts)).

## How it works
### Creating a new group for nodes
1. Call `groupNodes(graph, ids, title)` to initiate the grouping process.
2. `groupsWithout` is called to filter the existing groups, removing any that contain nodes listed in `ids`.
3. A fresh ID is generated using `freshId('g', ...)` to ensure uniqueness.
4. A new group object is created with the provided `title` (which is passed through `cleanTitle`).
5. The function returns a new graph object where the old groups are replaced by the filtered groups plus the new group.

### Removing a group
1. Call `ungroup(graph, groupId)` to remove the specified group.
2. `withGroups` is called to construct the new graph, omitting the group matching `groupId`.

### Renaming a group
1. Call `renameGroup(graph, groupId, title)` to update the title.
2. `withGroups` is called to map over the existing groups, updating the title only for the group matching `groupId` after sanitization via `cleanTitle`.

## Changing it
### Changing the maximum group title length
1. Modify the constant `GROUP_TITLE_MAX` in `src/editor/node-graph/model/graph-groups.ts`.
2. If the change affects display logic, ensure related UI components consuming `cleanTitle` are updated.

### Modifying group creation logic
1. Adjust the filtering logic within `groupsWithout` if the rule for dropping empty groups needs to change.
2. Update the logic in `groupNodes` if the node selection criteria (currently based on `ids.has(n.id)`) needs refinement.

## Contracts & pitfalls
- A node can belong to at most one group at any time.
- Groups left with zero nodes are automatically removed by `groupsWithout`.
- `groupNodes` returns `null` if none of the provided `ids` correspond to nodes actually present in the graph.
- Group titles are strictly enforced to be trimmed, single-line, and capped at `GROUP_TITLE_MAX` by `cleanTitle`.

## Configuration
No configuration.
