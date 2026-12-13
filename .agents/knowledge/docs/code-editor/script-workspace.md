# Script Workspace Management (`src/code-editor/script-workspace.ts`)

This file defines constants, utility functions, and logic for managing the structure and paths of user-defined scripts within the code editor environment.

## Look here to
- Determine if a given asset is considered a script asset within the project structure.
- Convert a virtual path into a file path relative to the `Scripts/` directory.
- Validate and normalize user input strings into valid script paths ending in `.ts`.
- Generate the hierarchical folder tree structure for the code editor's side panel from a list of script paths.
- Derive a suitable class name from a script's file path.

## Not here
- The definition of `AssetResponse` structure: found in [app/api/models/omega-api.models.md](/app/api/models/omega-api.models.md).
- The mechanism for internationalization/translation lookups: found in [i18n/i18n.md](/i18n/i18n.md).
- The entry point script definition: referenced as `main.ts` in the constant `ENTRY_SCRIPT`.

## How it works
### Building the Workspace Tree
1. Initialize the root `WorkspaceNode` using the translated label for scripts.
2. Iterate over the provided `scriptPaths` array.
3. For each `path`, split it into path `parts`.
4. Traverse the `root` node, creating intermediate nodes as necessary, until the final node corresponding to the path is reached.
5. After all paths are processed, the `sort` function is called recursively on the `root` to order children: directories come before files, and within those groups, sorting is alphabetical by name.
6. The final sorted `root` node is returned.

### Normalizing Script Path Input
1. The input string is trimmed, and backslashes (`\`) are replaced with forward slashes (`/`).
2. The string is split by `/`, and empty segments are filtered out.
3. If the resulting segments array is empty, or if any segment is `.` or `..`, the function returns `null`.
4. The segments are joined back into a path string.
5. If the resulting path does not end with `.ts`, the extension is replaced with `.ts`.
6. The final, normalized path is returned.

## Changing it
### Changing Script Directory Constants
1. Modify `SCRIPTS_DIR` if the root directory for user scripts needs to change.
2. Update `ENTRY_SCRIPT` if the primary script file name changes.
3. Update `BUNDLE_DIR` or `BUNDLE_FILE` if the output location for compiled assets needs adjustment.

### Altering Path Normalization Rules
1. Modify the regex in `normalizeScriptPath` to change how path separators are handled (e.g., supporting different separators).
2. Adjust the segment filtering logic in `normalizeScriptPath` if different path components (like `.` or `..`) should be allowed or handled differently.

## Contracts & pitfalls
- `toScriptPath` assumes that if a path starts with `SCRIPTS_DIR`, the remainder is a valid relative path structure.
- `normalizeScriptPath` strictly enforces that the output path must end in `.ts`.
- `buildWorkspaceTree` relies on the `WorkspaceNode` structure having a non-null `children` array when traversing, which is guaranteed by the initialization logic.
- `classNameFor` assumes that `scriptPath.split('/').pop()` will always yield a non-null string, which is true if `scriptPath` is non-empty.

## Configuration
No configuration.
