# TransformSpace (`editor/behaviours/scene-editor/transform-space.enum.ts`)

This file defines the enumeration constants used to specify coordinate spaces for transformations within the scene editor.

## Look here to
- What are the valid coordinate spaces for transformations in the scene editor?
- Where can I find the definition for 'Local' or 'World' space?
- How should I reference coordinate space types in other editor components?

## Not here
(Fallback: omit the section when nothing relevant.)

## How it works
Definitions only: no runtime flow. This file defines the `TransformSpace` enum containing two string members: `Local` and `World`.

### Defining Coordinate Spaces
The enum defines the two possible coordinate systems: `Local` and `World`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The enum values must strictly be 'Local' or 'World' strings.
- Any code consuming this enum must handle both defined members correctly.

## Configuration
No configuration.
