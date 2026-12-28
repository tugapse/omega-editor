# GraphGroupView (`editor/shader-graph/canvas/graph-group-view.ts`)

This file re-exports the `GraphGroupView` component from the node graph canvas module.

## Look here to
- Where is the primary `GraphGroupView` component defined and exported?
- How can I access the `GraphGroupView` class for use in other parts of the editor?

## Not here
- The internal implementation details of `GraphGroupView` itself; those are in the source file it imports from ([editor/shader-graph/canvas/graph-group-view.ts](/editor/shader-graph/canvas/graph-group-view.md)).

## How it works
### Re-exporting GraphGroupView
1. The file directly exports `GraphGroupView` from the module located at `../../node-graph/canvas/graph-group-view`.

## Changing it
### Changing the exported component
1. Modify the `export` statement to point to a different source file if the implementation of `GraphGroupView` has moved.

## Contracts & pitfalls
No special contracts.

## Configuration
No configuration.
