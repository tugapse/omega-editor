# ScriptPaths (`src/code-editor/script-paths.ts`)

This file defines constants and the `ScriptPaths` class responsible for mapping between virtual file system paths and the specific conventions used for project scripts, packages, and build assets.

## Look here to
- determine if a given asset asset is considered a project script file
- convert a virtual path into the path format used by the code editor
- convert a code editor path back into a virtual path
- check if a path belongs to the project's local scripts or a packaged script
- find out which scripts require type checking during a save operation
- generate the file tree structure for the code editor's side panel
- derive a PascalCase class name from a script's file path

## Not here
- The definition of `AssetResponse` structure: see [app/api/models/omega-api.models.md](/app/api/models/omega-api.models.md).
- The mechanism for internationalization lookups: see [i18n/i18n.md](/i18n/i18n.md).
- The entry point script definition: see [main.md](/main.md).

## How it works
### Path Conversion Flow
1. `ScriptPaths.fromVirtual(virtualPath)`: Checks if `virtualPath` starts with `SCRIPTS_DIR`. If true, it slices the prefix off; otherwise, it prepends `/` to the path.
2. `ScriptPaths.toVirtual(path)`: Checks if `path` starts with `/`. If true, it removes the leading `/`; otherwise, it prepends `SCRIPTS_DIR`.

### Script Identification Flow
1. `ScriptPaths.isScript(asset)`: Calls `ScriptPaths.hasScripts(asset.virtualPath)` and verifies the path ends with `.ts` or `.js`.
2. `ScriptPaths.hasScripts(virtualPath)`: Returns true if `virtualPath` starts with `SCRIPTS_DIR` or `PACKAGES_ROOT`.
3. `ScriptPaths.isOfPackage(path)`: Returns true if `path` starts with `PACKAGES_ROOT` or `/${PACKAGES_ROOT}`.

### Script Path Normalization Flow
1. `ScriptPaths.normalize(input)`: Trims and replaces backslashes in `input`. It filters out empty segments and segments that are `.` or `..`. If the resulting path is empty, it returns `null`. It ensures the path ends in `.ts` if it doesn't already. If the original input started with `/${PACKAGES_ROOT}`, it prepends `/` to the normalized path; otherwise, it returns the path relative to `SCRIPTS_DIR`.

### Workspace Tree Generation Flow
1. `ScriptPaths.tree(scriptPaths)`: Initializes a root `WorkspaceNode`. It iterates over `scriptPaths`, splitting each path into parts. For each path, it traverses the tree structure, creating nodes as necessary, ensuring that nodes are created as directories if they are not the final segment. Finally, it calls `sort(root)` to order children: packages (`/`) last, directories before files, and alphabetically by name.

## Changing it
### Adjusting Path Prefixes
1. Modify `SCRIPTS_DIR`, `PACKAGES_ROOT`, or `ENTRY_SCRIPT` constants to change the base directory conventions.
2. If changing these constants, ensure that any consuming code relying on the current path structure is updated.

### Modifying Script Path Normalization Logic
1. Change the logic inside `ScriptPaths.normalize(input)` to alter how user input is parsed or how `.ts` extension is enforced.
2. If changing the logic, verify that the resulting path correctly maps to either a relative script path or a package path as intended.

## Contracts & pitfalls
- `ScriptPaths.normalize`: Returns `null` if the input is empty or contains `.` or `..` segments.
- `ScriptPaths.tree`: The sorting logic prioritizes paths starting with `/` (packages) last, followed by directory status, then alphabetical name.
- `ScriptPaths.toCheck`: Only scripts not prefixed with `/${PACKAGES_ROOT}` are checked unless they are explicitly listed in the `editing` array.

## Configuration
No configuration.
