# TilePaintState (`editor/sprites/tile-paint-state.ts`)

This file defines the `TilePaintState` interface, which encapsulates the necessary context and callbacks for managing tile painting operations within the tilemap inspector.

## Look here to
- What data structure holds the state when painting tiles on a map?
- How is the tile painting operation configured during a stroke?
- Where is the callback function for recording stroke history located?

## Not here
- The definition of `TilemapBehaviour` itself is located in `omega-game-engine`.

## How it works
Definitions only: no runtime flow. The `TilePaintState` interface defines the structure containing the `tilemap` (a `TilemapBehaviour`), the `tile` number being painted, an `erase` boolean flag, and a `record` callback function.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
The `record` function must accept two arrays of numbers (`before` and `after`) representing the state of cells before and after the stroke for undo functionality.

## Configuration
No configuration.
