# RecipeDocument (`src/editor/terrain/relief/layers/recipe-document.ts`)

This file handles the serialization and deserialization of `.relief` documents, which define terrain modification recipes containing layers and shapes.

## Look here to
- How to read a `.relief` document from a JSON string into a `ReliefRecipe`.
- How to write a `ReliefRecipe` into a `.relief` file, including packing associated binary data.
- What the valid blend modes (`replace`, `add`, `raise`, `carve`) and terrain edges (`near`, `far`, `left`, `right`) are.
- How to correctly parse complex shapes like `band`, `blob`, and `path` from raw JSON input.

## Not here
- The definition of `ReliefRecipe` or `ReliefLayer`: defined in `./layer-types`.
- The logic for packing binary data: handled by `BlobPack` ([editor/assets/documents/blob-pack.md]).
- The general mechanism for reading/writing editor documents: handled by `EditorDocuments` ([editor/assets/documents/editor-document.md]).
- The definition of asset kinds: available in `AssetKinds` ([editor/assets/explorer/asset-kinds.md]).

## How it works
### Reading a .relief document
1. Call `RecipeDocument.read(text)` with the JSON string.
2. `EditorDocuments.read` parses the text using `FORMAT` (which is `AssetKinds.ofType('relief').document`).
3. The layers are processed by mapping over `doc.data?.layers`, calling `RecipeDocument.readLayer` for each.
4. The resulting `ReliefRecipe` and `BlobTable` (or null) are returned.

### Writing a .relief document
1. Call `RecipeDocument.write(recipe, arrays, binFile)` with the recipe, painted arrays, and binary filename.
2. The code iterates through `recipe.layers` and `l.shapes` to identify shapes where `s.kind === 'painted'` and the corresponding blob exists in `arrays`, collecting these into `used`.
3. If `used` is empty, `EditorDocuments.write` is called with only the recipe.
4. If `used` is not empty, `BlobPack.pack` is called with `used` and `binFile` to get `bytes` and `table`.
5. `EditorDocuments.write` is called with the recipe and the `table` to generate the final text.

## Changing it
### Modifying shape parsing logic
1. Locate `RecipeDocument.readShape(raw)`.
2. Update the `switch (kind)` block to handle a new shape kind.
3. If the new kind requires specific numerical parameters, ensure `RecipeDocument.number` is used with appropriate fallbacks and bounds.
4. If the new kind relies on external data structures, ensure those structures are available or updated.

### Changing default values for layer properties
1. Modify the default values within `RecipeDocument.readLayer(raw, k)`.
2. Specifically, adjust the fallback values for `strength` (defaulting to 1) or the default `blend` mode if the input `raw?.blend` is missing or invalid.

## Contracts & pitfalls
- The `read` function throws `DocumentError` if the input text is not a relief recipe or if the document is newer than the editor version.
- `RecipeDocument.readLayer` assumes that if `raw?.shapes` is present, it is an array; otherwise, it defaults to an empty array.
- `RecipeDocument.readShape` returns `null` if the shape `kind` is not one of `'whole'`, `'band'`, `'blob'`, `'path'`, or `'painted'`.
- The `write` function only keeps binary data (`arrays`) corresponding to shapes explicitly marked as `'painted'` in the recipe.

## Configuration
No configuration.
