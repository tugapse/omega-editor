# PalettePlace (`editor/shader-graph/palette/palette-place.ts`)

This file serves as an export boundary, making the `Place` and `placeInside` types available from the node graph geometry definitions.

## Look here to
- Where can I find the definitions for `Place` and `placeInside`?
- How do I use the `Place` type when working with shader graph palette elements?
- Which geometry types are available for use in the palette?

## Not here
- The implementation details of the `Place` or `placeInside` types themselves (these are in `../../node-graph/canvas/geometry`).

## How it works
Definitions only: no runtime flow. This file exports the `Place` and `placeInside` types imported from `../../node-graph/canvas/geometry`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
No special contracts.

## Configuration
No configuration.
