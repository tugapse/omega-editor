# VisualScriptDocumentFile (`src/editor/visual-script/document/visual-script-document-file.ts`)

This file handles the serialization and deserialization of `.vscript` documents, which represent visual script graphs.

## Look here to
- How to read or write a `.vscript` file to/from the editor state.
- What the structure of the `VisualScriptGraph` object must be when reading from a file.
- How to correctly parse variable definitions (`ScriptVariable`) from raw document data.
- Where to find the list of supported variable types (`VALID_VAR_TYPES`).

## Not here
- The definition of the `VisualScriptGraph` structure itself (see `../model/vs-types`).
- The logic for generic document I/O (see [editor/assets/documents/editor-document.md](/editor/assets/documents/editor-document.md)).
- The definition of asset kinds (see [editor/assets/explorer/asset-kinds.ts](/editor/assets/explorer/asset-kinds.ts)).

## How it works
### Reading a .vscript file
1. `VisualScriptDocumentFile.read(text)` is called, which uses `EditorDocuments.read` to get raw data using the format defined by `VisualScriptDocumentFile.format()`.
2. The raw data is passed to `VisualScriptDocumentFile.from(raw)`.
3. `VisualScriptDocumentFile.from` parses `raw.variables` via `VisualScriptDocumentFile.variables`, `raw.nodes` into `VsNode[]`, `raw.links` into `GraphLink[]`, and `raw.groups` via `VisualScriptDocumentFile.groups`.
4. Metadata like `className`, `menuPath`, and `description` are extracted from the raw object.
5. A `VisualScriptGraph` object is constructed and returned.

### Writing a .vscript file
1. `VisualScriptDocumentFile.write(graph)` is called, taking a `VisualScriptGraph` instance.
2. The document format is retrieved via `VisualScriptDocumentFile.format()`.
3. `EditorDocuments.write` is called to serialize the `VisualScriptGraph` into a string.

## Changing it
### Modifying supported variable types
1. Update the `VALID_VAR_TYPES` Set in `VisualScriptDocumentFile`.
2. Ensure any new type adheres to the structure expected by `ScriptVariable` in `../model/vs-types`.

### Changing how node coordinates are handled on read
1. Modify the logic inside `VisualScriptDocumentFile.from` where `n.x` and `n.y` are assigned to the new `VsNode` object.
2. If coordinate parsing logic changes, ensure `Number.isFinite()` checks are updated.

## Contracts & pitfalls
- The input `raw` object in `VisualScriptDocumentFile.from` must conform to the expected structure (containing `variables`, `nodes`, `links`, etc.) for correct parsing.
- Node IDs must be unique strings within the document for links and groups to resolve correctly.
- Variable types are strictly validated against `VALID_VAR_TYPES`; unknown types default to `'number'`.
- `VisualScriptDocumentFile.cleanValue` only accepts strings, booleans, or arrays of 1-4 finite numbers; other types are discarded during deserialization.

## Configuration
No configuration.
