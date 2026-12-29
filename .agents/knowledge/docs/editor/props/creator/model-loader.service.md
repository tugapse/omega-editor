# ModelLoaderService (`src/editor/props/creator/model-loader.service.ts`)

This service is responsible for reading and parsing various 3D model file formats (FBX, GLB, COLLADA) from a project, and subsequently resolving and loading associated texture data for the model generator.

## Look here to
- How to load a model given a project ID and asset reference string (`ref`)?
- Where is the logic to determine if the input buffer is FBX, GLB, or COLLADA?
- How are textures associated with model materials resolved if they are not embedded in the model file?
- How is the maximum texture size (`IMAGE_MAX`) enforced during pixel extraction?

## Not here
- The specific implementation details of FBX, GLB, or COLLADA parsing: handled by `omega-game-engine` parsers.
- The logic for resolving external project images by path: handled by `ModelImportService` ([editor/assets/explorer/model-import.service.md]).
- The structure of the resulting model parts and materials: defined in `ModelReader` ([editor/props/models/model-reader.md]).
- The definition of texture pixel data: found in `TexturePixels` ([editor/props/textures/texture-noise.ts]).

## How it works
### Loading a model
1. `load(projectId, ref)` is called to start the process.
2. `this.files.assetBytes(projectId, ref)` fetches the raw bytes for the model reference.
3. `ModelLoaderService.parse(bytes.buffer...)` determines the file type (FBX, GLB, or COLLADA) and parses the data into `ModelData`.
4. `ModelReader.parts(data)` extracts model parts and material counts.
5. The service iterates through `data.materials` to find associated albedo images.
6. For each image, `this.projectPixels(projectId, image.data, image.path)` is called to get texture pixels.
7. If `projectPixels` returns pixels, they are stored in the `images` map; otherwise, the image path/name is added to `missingImages`.
8. Finally, a `ModelSource` object containing the reference, parts, materials (with resolved images), and missing images is returned.

### Resolving project textures
1. `projectPixels(projectId, data, path)` is called.
2. If `data` (embedded bytes) is not provided but `path` is, `this.importer.resolveProjectImage(path)` attempts to find the asset reference.
3. If found, `this.files.assetBytes` fetches the bytes for that asset.
4. The bytes are decoded and processed by `ImageCodec.pixels(await ImageCodec.decode(bytes))` to return `TexturePixels`, capped at `IMAGE_MAX`.

## Changing it
### Changing the maximum texture size
1. Modify the constant `IMAGE_MAX` at the top of the file.
2. This change will affect how `ImageCodec.pixels` scales down textures during the `projectPixels` call.

### Adding support for a new model format
1. Update the `ModelLoaderService.parse` static method to check for the new format signature.
2. Add a new conditional check: `if (NewFormatReader.isNewFormat(buffer)) return NewFormatReader.parse(buffer);`.
3. Ensure the new parser returns a structure compatible with `ModelData`.

## Contracts & pitfalls
- The `load` method assumes that `this.files.assetBytes` successfully retrieves the bytes for the given `ref`.
- If a material references an image, and `projectPixels` fails (either due to missing embedded data or failure to resolve/decode external assets), the image path is recorded in `missingImages`.
- The `ModelLoaderService.parse` method throws an error if the buffer does not match FBX, GLB, or COLLADA signatures.
- Albedo textures larger than `IMAGE_MAX` (1024) are scaled down during pixel extraction.

## Configuration
No configuration.
