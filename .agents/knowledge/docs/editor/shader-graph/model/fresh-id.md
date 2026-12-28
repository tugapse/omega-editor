# FreshId (`editor/shader-graph/model/fresh-id.ts`)

This file serves as a direct re-export mechanism, making the `freshId` function available within the shader graph model context.

## Look here to
- Use the `freshId` function within the shader graph model definitions.
- Access the ID generation utility from the shader graph component.

## Not here
- The implementation details of ID generation: found in [../../node-graph/model/fresh-id](/node-graph/model/fresh-id.md).

## How it works
### Re-exporting freshId
1. The module imports `freshId` from `../../node-graph/model/fresh-id`.
2. The module exports this imported `freshId` directly.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
No special contracts.

## Configuration
No configuration.
