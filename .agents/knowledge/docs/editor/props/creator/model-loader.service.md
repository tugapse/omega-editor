# ModelLoaderService (`src/editor/props/creator/model-loader.service.ts`)

This service is responsible for reading and parsing 3D model files (FBX or COLLADA) from a project, extracting model geometry, and resolving associated texture pixels.

## Look here to
- How to load a model given a project ID and asset reference (`ref`)?
- Where is the logic to determine if a file is FBX or COLLADA?
- How are textures resolved if they are referenced by path instead of being embedded in the model file?
- What is the maximum size constraint (`IMAGE_MAX`) applied when decoding albedo textures?

## Not here
- The definition of `ModelData`, `ColladaParser`, or `FbxReader` are in `omega-game-engine`.
- The logic for resolving project images by path is in the model importer ([editor/assets/explorer/model-import.service.md](/editor/assets/explorer/model-import.service.md)).
- The structure of the resulting model parts and materials is defined in ([editor/props/models/model-reader.ts](/editor/props/models/model-reader.md)).

## How it works
### Loading a Model
1. `load(projectId, ref)` is called, which first fetches the raw asset bytes using `this.files.assetBytes(projectId, ref)`.
2. The raw bytes are passed to `ModelLoaderService.parse()` to get `ModelData`, which determines if the file is FBX or COLLADA and calls the respective parser.
3. `ModelReader.parts(data)` extracts geometry parts and material counts.
4. The service iterates through `data.materials`, attempting to resolve the albedo image for each material.
5. For each material, `this.projectPixels(projectId, image.data, image.path)` is called.
    - If the image has embedded data (`image.data`), it is decoded directly.
    - If only a path is available (`image.path`), `this.importer.resolveProjectImage(path)` is used to find the asset bytes, which are then decoded.
6. If pixel decoding succeeds, the `TexturePixels` are stored; otherwise, the image path is added to `missingImages`.
7. Finally, a `ModelSource` containing the reference, parts, materials (with resolved textures), and missing image list is returned.

### Parsing Model Data
1. `ModelLoaderService.parse(buffer)` checks if the `ArrayBuffer` is FBX using `FbxReader.isFbx(buffer)`. If true, `FbxParser.parse(buffer)` is called.
2. If not FBX, it checks if the buffer is COLLADA using `ColladaParser.isCollada(buffer)`. If true, the buffer is decoded to text and `ColladaParser.parse()` is called.
3. If neither check passes, an error is thrown using `tr('error.not_a_model')`.

## Changing it
### Changing the maximum texture size limit
1. Modify the constant `IMAGE_MAX` at the top of the file.
2. Ensure any downstream consumers relying on texture size limits are updated if this change affects performance or memory constraints.

### Altering model loading fallback behavior
1. Modify the logic within `load()` to change how `missingImages` is populated when `projectPixels` fails or throws.
2. If changing the fallback, verify that the `ModelReader.materials` call correctly handles the resulting `images` map structure.

## Contracts & pitfalls
- The `load` method assumes `this.files.assetBytes` returns bytes that can be correctly sliced into an `ArrayBuffer` for parsing.
- The `projectPixels` method assumes that if `path` is provided, `this.importer.resolveProjectImage(path)` will return a valid asset reference or `null`.
- The static `parse` method strictly requires the input buffer to be either FBX or COLLADA; any other format will throw `tr('error.not_a_model')`.
- Albedo textures larger than `IMAGE_MAX` (1024) are scaled down during decoding.

## Configuration
No configuration.
