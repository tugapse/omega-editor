# PackageScripts (`src/editor/assets/packages/package-scripts.ts`)

This file provides static utility methods for parsing script source code to extract import dependencies, registered class names, and mapping class names back to their originating script paths.

## Look here to
- How to find all external script dependencies imported by a given script source code.
- How to extract all defined class names from a block of text (like a scene definition).
- How to map a known class name back to the specific script file that registered it.
- How to resolve a virtual script path to its physical path within the project structure.

## Not here
- The logic for resolving import paths: handled by [code-editor/script-bundling.md](/code-editor/script-bundling.md).
- The logic for reading script metadata from source code: handled by [code-editor/script-metadata-source.md](/code-editor/script-metadata-source.md).
- The logic for mapping virtual paths to physical paths: handled by [code-editor/script-paths.md](/code-editor/script-paths.md).

## How it works
### Resolving script imports
1. Input: `source` (script code), `path` (script's relative path), `all` (map of all scripts).
2. The `IMPORT` regex finds all import statements in `source`.
3. For each match, `ScriptBundling.resolve` is called using `all`, `path`, and the matched path segment.
4. The results are filtered to remove `null` resolutions and duplicates, returning an array of resolved script paths.

### Extracting class names
1. Input: `text` (the text to scan).
2. The `CLASS_NAME` regex scans `text` for patterns matching `"className": "..."`.
3. All captured class names are collected into a `Set` and returned.

### Mapping class names to scripts
1. Input: `all` (read-only map of all scripts).
2. Initializes an empty `Map` to store name-to-path mappings.
3. Iterates over every `[path, source]` in `all`.
4. Calls `ScriptMetadataSource.read(source)` to get the script's state.
5. If the state kind is not `'none'`, the script's `className` is mapped to `path`.
6. If the state kind is `'ready'`, the script's `metadata.name` is mapped to `path`.
7. The resulting map is returned.

### Resolving virtual script path
1. Input: `virtualPath` (the path to check).
2. Calls `ScriptPaths.isScript({ virtualPath })` to check validity.
3. If valid, `ScriptPaths.fromVirtual(virtualPath)` is called to return the physical path; otherwise, `null` is returned.

## Changing it
### Modifying import resolution logic
1. Change the `IMPORT` regex if new import syntaxes need to be supported.
2. Update the call to `ScriptBundling.resolve` if the resolution parameters need adjustment.
3. Ensure the filtering logic (`resolved !== null`) matches the desired behavior for unresolved imports.

### Changing how class names are extracted
1. Modify the `CLASS_NAME` regex to match new patterns for defining class names in source text.
2. Update the logic within `classNames` if the extraction needs to consider context beyond the regex match.

## Contracts & pitfalls
- `byClassName` relies on `ScriptMetadataSource.read` correctly populating `state.className` and `state.metadata.name`.
- The `imports` method relies on `ScriptBundling.resolve` returning a valid path string or `null`.
- The `classNames` method assumes class names are always present in the format `"className": "..."`.
- `pathOf` relies on `ScriptPaths.isScript` accurately identifying valid script paths.

## Configuration
No configuration.
