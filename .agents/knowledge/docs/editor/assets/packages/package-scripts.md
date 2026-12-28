# PackageScripts (`src/editor/assets/packages/package-scripts.ts`)

This file provides static utility methods for analyzing script source code to determine dependencies, registered class names, and script paths within the project structure.

## Look here to
- determine all script dependencies imported by a given script source code
- extract all registered class names from a block of text
- map class names back to the specific script path that registered them
- find the relative script path corresponding to a virtual path

## Not here
- The actual logic for resolving script imports: handled by [code-editor/script-bundling.ts](/code-editor/script-bundling.md).
- The logic for reading script metadata: handled by [code-editor/script-metadata-source.ts](/code-editor/script-metadata-source.md).
- The logic for path resolution: handled by [code-editor/script-paths.ts](/code-editor/script-paths.md).

## How it works
### Determining Script Imports
1. Input script `source` and `path` are processed using the `IMPORT` regex to find all import statements.
2. For each match, `ScriptBundling.resolve` is called using the `all` map, the script `path`, and the matched import path.
3. The results are filtered to remove `null` values and duplicates, returning the array of resolved script paths.

### Mapping Class Names to Scripts
1. The method iterates over every `[path, source]` pair in the input `all` map.
2. For each source, `ScriptMetadataSource.read(source)` is called to get the script's metadata state.
3. If the state `kind` is not `'none'`, the script's `state.className` is mapped to the `path`.
4. If the state `kind` is `'ready'`, the script's `state.metadata.name` is mapped to the `path`.

### Finding Script Path from Virtual Path
1. The input `virtualPath` is checked using `ScriptPaths.isScript`.
2. If it is identified as a script path, `ScriptPaths.fromVirtual` is called to return the relative script path; otherwise, `null` is returned.

## Changing it
### Modifying Import Dependency Resolution
1. Update the `IMPORT` regex if new import syntaxes need to be supported.
2. Modify the call to `ScriptBundling.resolve` within `PackageScripts.imports` if the resolution logic needs to change based on the `all` map structure.

### Altering Class Name Extraction Logic
1. Change the `CLASS_NAME` regex if the pattern for defining a class name in the text changes.
2. Adjust the logic inside `PackageScripts.classNames` to handle different text formats.

## Contracts & pitfalls
- `PackageScripts.imports` assumes that `ScriptBundling.resolve` correctly returns `null` for unresolved imports.
- `PackageScripts.byClassName` relies on `ScriptMetadataSource.read` returning a state object with a defined `kind` and either `className` or `metadata.name`.
- `PackageScripts.pathOf` relies on `ScriptPaths.isScript` accurately identifying script paths.

## Configuration
No configuration.
