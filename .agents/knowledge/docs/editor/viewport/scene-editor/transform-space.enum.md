# TransformSpace (`editor/viewport/scene-editor/transform-space.enum.ts`)

This enum defines the discrete coordinate spaces—Local or World—used for applying transformations within the editor's scene context.

## Look here to
- Determine if a transformation should be calculated relative to an object's local coordinates or the global scene coordinates.
- Identify the valid coordinate space options for transformation operations.

## Not here
No relevant external dependencies or flows are defined in this file.

## How it works
Definitions only: no runtime flow. This file defines the `TransformSpace` enum containing two constant members: `Local` and `World`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
The values 'Local' and 'World' must be used consistently across all transformation logic to ensure correct spatial calculations.

## Configuration
No configuration.
