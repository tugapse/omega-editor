# PropDocumentFile (`editor/props/prop-document-file.ts`)

This file handles the serialization and deserialization of `.prop` documents, acting as the primary interface for reading and writing prop asset data to and from disk.

## Look here to
- How to parse raw JSON data into a validated `PropDocument` structure.
- Where to find the default values used when parsing a `.prop` file lacks specific fields.
- How to convert a `PropDocument` object back into the raw JSON string format for saving.
- Which specific recipe parsers (`rock`, `grass`, `model`, `tree`) are used based on the document's `generator`.
- What the file extension for a baked prop asset is (`.prop.bin`).

## Not here
- The definition of the `PropDocument` structure itself (see `editor/props/prop-types.md`).
- The logic for reading/writing the underlying file stream (handled by `editor/assets/documents/editor-document.md`).
- The definition of asset types (see `editor/assets/explorer/asset-kinds.md`).

## How it works
### Reading a .prop file
1. `PropDocumentFile.read(text)` calls `EditorDocuments.read(text, FORMAT)` to extract the raw data using the 'prop' asset kind.
2. The raw data is passed to `PropDocumentFile.from(raw)`.
3. `PropDocumentFile.from(raw)` validates and constructs the `PropDocument`, applying defaults from `PropDefaults.create(category)` and clamping values using `PropDocumentFile.number`.
4. Specific recipe parsing (`PropDocumentFile.recipe`) is called based on the document's `generator` ID to build the appropriate recipe (`RockRecipe`, `GrassRecipe`, etc.).
5. The final `PropDocument` is returned.

### Writing a .prop file
1. `PropDocumentFile.write(prop)` takes a `PropDocument` object.
2. It calls `EditorDocuments.write(FORMAT, prop)` to serialize the object into a string format recognized by the editor.

### Baking a prop file name
1. `PropDocumentFile.bakedName(propFile)` appends `.bin` to the input prop file name.

## Changing it
### Adjusting input validation constraints
1. Modify the bounds within `PropDocumentFile.number` calls in `PropDocumentFile.from` or within the recipe parsing methods (`PropDocumentFile.rock`, etc.) to change acceptable ranges for properties like `levels` or `variants`.
2. If changing bounds, ensure `PropDefaults` provides sensible fallback values for the new constraints.

### Altering default recipe behavior
1. Modify the constants within `PropDefaults` or the default structures referenced in the recipe parsing methods (e.g., `DEFAULT_ROCK_RECIPE` in `PropDocumentFile.rock`).
2. If changing defaults, ensure the logic in `PropDocumentFile.from` correctly falls back to these defaults when `raw` data is missing.

## Contracts & pitfalls
- The `PropDocumentFile.from` method assumes that if `raw?.category` is present, it must be one of the values listed in `PROP_CATEGORIES`, otherwise it defaults to `'stone'`.
- The `PropDocumentFile.recipe` logic relies on the `generator` ID being one of `'grass'`, `'model'`, `'tree'`, or defaulting to rock parsing.
- The `PropDocumentFile.tree` method strictly enforces that the first node found with `kind: 'trunk'` is used as the trunk, and subsequent nodes are used for the rest of the tree, up to `MAX_TREE_NODES - 1`.
- The `PropDocumentFile.material` method has legacy logic: if `raw?.albedo` is a PNG source and no `WHOLE_PART` exists, it automatically creates a `WHOLE_PART` texture entry.
- `PropDocumentFile.number` clamps input values between `min` and `max`; if the input is not a finite number, the provided `fallback` is used.

## Configuration
No configuration.
