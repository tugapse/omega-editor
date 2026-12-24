# ShapeEditState (`src/editor/sprites/shape-edit-state.ts`)

This interface defines the state required for editing the points of a sprite shape within the Scene view.

## Look here to
- Define the structure for tracking sprite shape point modifications during editing.
- Determine what data is needed to record changes for undo functionality.
- Access the `SpriteShapeBehaviour` object being actively edited in the Scene view.

## Not here
- The implementation details of `SpriteShapeBehaviour` itself.
- The logic for calling the `record` function; this is external to the state definition.

## How it works
Definitions only: no runtime flow. This file defines the `ShapeEditState` interface, which bundles a `SpriteShapeBehaviour` instance and a callback function (`record`) used to log point changes before and after an edit.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The `record` function must accept two arrays of `Point2`: the state before the edit and the state after the edit.
- The `shape` property must conform to the `SpriteShapeBehaviour` type imported from `omega-game-engine`.

## Configuration
No configuration.
