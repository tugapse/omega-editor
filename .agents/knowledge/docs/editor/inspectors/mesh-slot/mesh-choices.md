# MeshChoices (`src/editor/inspectors/mesh-slot/mesh-choices.ts`)

This file defines data structures and static methods for representing and identifying mesh and model assets within the editor's inspection system.

## Look here to
- determine if an asset name corresponds to an importable model file
- generate a list of `MeshChoice` objects from a loaded model's data
- format a human-readable display name for a mesh URI using known model and mesh names
- understand the structure of `MeshChoice` and `ModelChoice` interfaces

## Not here
- The logic for testing if an asset is importable: handled by the model import service ([editor/assets/explorer/model-import.service.md](/editor/assets/explorer/model-import.service.md)).
- The definition of `ModelData` or `ModelPartUri`: these types are imported from `omega-game-engine`.

## How it works
### Generating MeshChoices from Model Data
1. Iterate through `model.nodes` to build a `Map` (`names`) mapping mesh index to node name, ensuring each mesh index is recorded only once.
2. Map over `model.meshes` to create an array of `MeshChoice` objects.
3. For each mesh, construct the `uri` using `ModelPartUri.of(modelUri, 'mesh', index)` and set the `name` using the name retrieved from the `names` map, falling back to `#${index}` if not found.

### Displaying Mesh Names
1. Parse the input `uri` using `ModelPartUri.parse(uri)`. If parsing fails, return the original `uri`.
2. Look up the model name using `modelNames.get(part.modelUri)` or fall back to stripping the `asset://` prefix from `part.modelUri`.
3. Construct the final string as `${model} › ${meshNames.get(uri) ?? `#${part.index}`}`, using the mesh name from `meshNames` or falling back to `#${part.index}`.

## Changing it
### Modifying Mesh Identification Logic
1. Change the logic inside `MeshChoices.isModel` to use a different test function or configuration.
2. Update the call to `IMPORTABLE_MODEL.test()` within `MeshChoices.isModel` to reflect the new criteria.

### Altering Mesh URI Generation
1. Modify the `ModelPartUri.of` call within `MeshChoices.of` if the URI structure needs to change.
2. Adjust the fallback mechanism in `MeshChoices.of` if the node name mapping logic needs refinement.

## Contracts & pitfalls
- `MeshChoices.of` assumes that `model.nodes` and `model.meshes` are correctly structured parts of `ModelData`.
- `MeshChoices.displayName` relies on `ModelPartUri.parse` successfully extracting necessary components (`modelUri`, `index`).
- The name mapping in `MeshChoices.of` ensures each mesh index is associated with only one node name, prioritizing the first node encountered for a given mesh index.

## Configuration
No configuration.
