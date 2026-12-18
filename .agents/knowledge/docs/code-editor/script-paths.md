# ScriptPaths (`src/code-editor/script-paths.ts`)

This file defines constants and a utility class, `ScriptPaths`, responsible for managing and normalizing file paths related to user scripts within the code editor environment.

## Look here to
- determine if a given asset is a script asset located in the designated directory.
- convert a full virtual asset path into a path relative to the `Scripts/` directory.
- validate and normalize raw user input into a valid script path string (always ending in `.ts`).
- generate the hierarchical folder tree structure for the script workspace side panel.
- derive a PascalCase class name from a script's file path.

## Not here
- The definition of `AssetResponse` structure: found in [app/api/models/omega-api.models.md](/app/api/models/omega-api.models.md).
- The implementation of internationalization functions: found in [i18n/i18n.md](/i18n/i18n.md).
- The entry point script definition: found in [main.md](/main.md).

## How it works
### Script Asset Identification
1. `ScriptPaths.isScript(asset)` checks if `asset.virtualPath` starts with `SCRIPTS_DIR` and ends with `.ts` or `.js`.

### Path Transformation (Virtual to Script)
1. `ScriptPaths.fromVirtual(virtualPath)` checks if `virtualPath` starts with `SCRIPTS_DIR`.
2. If true, it returns the path sliced to remove `SCRIPTS_DIR`. Otherwise, it returns the path unchanged.

### User Input Normalization
1. `ScriptPaths.normalize(input)` first trims input and replaces backslashes with forward slashes.
2. It splits the input by `/` and filters out empty segments.
3. It returns `null` if there are no segments or if any segment is `.` or `..`.
4. If valid, it joins the segments. If the resulting path does not end in `.ts`, it replaces the extension (if any) with `.ts`.

### Workspace Tree Generation
1. `ScriptPaths.tree(scriptPaths)` initializes a root `WorkspaceNode` using the translation key `tr('label.scripts')`.
2. It iterates over each `path` in `scriptPaths`.
3. For each path, it splits the path into `parts`.
4. It traverses the `root` node, creating nodes as necessary based on the path segments, ensuring the correct `isDirectory` flag is set.
5. After all paths are processed, the `sort` function is called recursively on the root to sort children: directories first (descending `isDirectory`), then alphabetically by name.

### Class Name Derivation
1. `ScriptPaths.className(scriptPath)` extracts the filename (without extension) from `scriptPath`.
2. It splits the base name by non-alphanumeric characters.
3. It maps these words to PascalCase format.
4. It checks if the resulting name starts with a letter or underscore; if not, it prepends `Script` to the name.

## Changing it
### Changing the base directory for scripts
1. Modify the `SCRIPTS_DIR` constant in `src/code-editor/script-paths.ts`.
2. Update any logic in `ScriptPaths.isScript` and `ScriptPaths.fromVirtual` if the path structure changes.

### Altering how user input is normalized
1. Modify the logic within `ScriptPaths.normalize(input)` in `src/code-editor/script-paths.ts`.
2. Ensure that any changes to path segment validation (`.` or `..`) are reflected consistently.

### Changing the tree sorting logic
1. Modify the `sort` function within `ScriptPaths.tree` in `src/code-editor/script-paths.ts`.
2. If sorting criteria change (e.g., alphabetical before directories), update the comparison logic in `node.children?.sort(...)`.

## Contracts & pitfalls
- `ScriptPaths.normalize` assumes that if a path segment is not `.` or `..`, it is a valid directory or file name.
- `ScriptPaths.tree` relies on `WorkspaceNode` having a mutable `children` array initialized correctly for the root node.
- `ScriptPaths.className` assumes the last segment of the path is the relevant filename; if paths can end in `/`, this logic may fail.
- The `tr` function relies on the `scoped` function from `../i18n/i18n` to resolve the translation key `code_editor.script_workspace`.

## Configuration
No configuration.
