# Graph Groups (`src/editor/shader-graph/model/graph-groups.ts`)

This file manages the grouping of nodes within a `ShaderGraph`, providing functions to create, modify, and query these node groups.

## Look here to
- how to move a set of nodes into a new group using `groupNodes`
- how to remove a specific group from the graph using `ungroup`
- what the maximum length for a group title is (`GROUP_TITLE_MAX`)
- how to find which group a specific node belongs to using `groupOf`
- how to ensure an empty group is removed from the graph structure

## Not here
- the definition of `ShaderGraph` or `GraphGroup` structures ([./graph-types.md](/editor/shader-graph/model/graph-types.md)).
- the mechanism for generating unique IDs (`freshId` from `./fresh-id`).

## How it works
### Creating a new group
1. Call `groupNodes` with the `graph`, a `ids` set of nodes to include, and a `title`.
2. `groupsWithout` is called first to filter out any existing groups that contain any of the provided node IDs.
3. A new unique ID is generated using `freshId`.
4. A new `GraphGroup` is created with the provided nodes and cleaned title.
5. `withGroups` updates the `ShaderGraph`, adding the new group, or omitting the `groups` field if no groups exist.

### Removing a group
1. Call `ungroup` with the `graph` and the `groupId` to remove.
2. `withGroups` is called to filter the graph's groups, excluding the specified `groupId`.

### Renaming a group
1. Call `renameGroup` with the `graph`, `groupId`, and new `title`.
2. `withGroups` iterates over the existing groups, updating the title of the matching group using `cleanTitle`.

### Finding a node's group
1. Call `groupOf` with the `graph` and `nodeId`.
2. The function searches `graph.groups` to find the group whose `nodes` array includes the `nodeId`, returning the `GraphGroup` or `null`.

## Changing it
### Modifying the group title length limit
1. Change the value of `GROUP_TITLE_MAX` in `src/editor/shader-graph/model/graph-groups.ts`.
2. Ensure any calling code respects this new limit if it relies on the title being truncated.

### Implementing a custom group ID generation
1. Modify or replace the call to `freshId` within `groupNodes` to use a different ID generation strategy.
2. Verify that the resulting `id` is unique across all existing groups in the graph.

## Contracts & pitfalls
- A node can belong to at most one group.
- Groups that become empty after nodes are removed are automatically dropped by `groupsWithout`.
- `groupNodes` returns `null` if none of the provided `ids` are found in `graph.nodes`.
- `withGroups` ensures that if the resulting list of groups is empty, the `groups` field is absent from the `ShaderGraph` object.
- `cleanTitle` enforces a maximum length of `GROUP_TITLE_MAX` and standardizes whitespace.

## Configuration
No configuration.
