# Graph Groups Model (`editor/shader-graph/model/graph-groups.ts`)

This file re-exports core functions and constants related to managing groups within a node graph structure.

## Look here to
- Access the constant `GROUP_TITLE_MAX` for title length constraints.
- Use `groupNodes` to retrieve nodes belonging to a specific group.
- Implement logic to create a new group using `groupOf`.
- Find all groups excluding a specified group using `groupsWithout`.
- Rename an existing group using `renameGroup`.
- Convert a grouped structure back into individual nodes using `ungroup`.

## Not here
- The definition or implementation of the exported functions and constants themselves, which reside in `../../node-graph/model/graph-groups`.

## How it works
Definitions only: no runtime flow. This file acts purely as an aggregation point, re-exporting symbols from `../../node-graph/model/graph-groups`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
No special contracts.

## Configuration
No configuration.
