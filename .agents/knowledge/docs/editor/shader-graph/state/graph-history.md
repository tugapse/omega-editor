# GraphHistory (`editor/shader-graph/state/graph-history.ts`)

This file serves as a direct re-export mechanism, making the `GraphHistory` model available from the `node-graph/model/graph-history` module.

## Look here to
- Access the `GraphHistory` model from the shader graph state context.
- Find the canonical definition of the graph history structure.

## Not here
- Logic for managing or manipulating the graph history state.
- Definitions of the `GraphHistory` class itself; see [editor/shader-graph/state/graph-history.md](/editor/shader-graph/state/graph-history.md) for the source definition.

## How it works
Definitions only: no runtime flow. This file exports the `GraphHistory` type/class definition from the module located at `../../node-graph/model/graph-history`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
No special contracts.

## Configuration
No configuration.
