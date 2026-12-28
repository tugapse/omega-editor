# CanvasMenu (`editor/shader-graph/canvas/canvas-menu.ts`)

This file serves as an export facade, making the `CanvasMenu` class and `MenuItem` type available from the node graph module.

## Look here to
- Where is the definition for `CanvasMenu` located?
- How is the `MenuItem` type defined and exported?
- Which module provides the core `CanvasMenu` implementation?

## Not here
- The implementation details of `CanvasMenu` itself, which are in [editor/shader-graph/canvas/canvas-menu.md](/editor/shader-graph/canvas/canvas-menu.md).

## How it works
Definitions only: no runtime flow. This file re-exports `CanvasMenu` and `MenuItem` from `../../node-graph/canvas/canvas-menu`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
No special contracts.

## Configuration
No configuration.
