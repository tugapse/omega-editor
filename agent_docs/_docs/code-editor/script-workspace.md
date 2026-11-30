## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Script Workspace Manager | [src/code-editor/script-workspace.ts](/src/code-editor/script-workspace.ts) |

This component manages the structure, paths, and metadata associated with user-defined scripts within the code editor environment. It provides utility functions to validate, normalize, and transform file paths, ensuring consistency between the editor's internal representation and the actual file system structure of the project assets.

It acts as a core utility service layer for the code editor, bridging the gap between user input (like path strings) and the structured data required by the editor's UI and asset loading mechanisms. It relies on definitions from [src/app/api/models/omega-api.models.ts](/src/app/api/models/omega-api.models.ts) for asset validation.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SCRIPTS_DIR` | Constant | Defines the root directory path for user scripts within the project assets. |
| `ENTRY_SCRIPT` | Constant | Specifies the default entry point script name (`main.ts`) required for a project. |
| `BUNDLE_DIR` | Constant | Defines the directory where compiled bundles are saved. |
| `BUNDLE_FILE` | Constant | Specifies the filename for the compiled script bundle. |
| `BUNDLE_PATH` | Constant | The full path to the compiled script bundle (`Build/scripts.js`). |
| `isScriptAsset` | Function | Checks if a given asset, identified by its `virtualPath`, belongs to the script directory and has a `.ts` or `.js` extension. |
| `toScriptPath` | Function | Strips the `Scripts/` prefix from a `virtualPath` if it exists, returning the path relative to the scripts directory. |
| `normalizeScriptPath` | Function | Cleans user input strings into a valid, standardized script path relative to `Scripts/`. Returns `null` if the input is empty or refers to directory traversal segments (`.` or `..`). |
| `buildWorkspaceTree` | Function | Constructs a hierarchical `WorkspaceNode` tree structure from an array of script paths, suitable for rendering the editor's side panel. |
| `classNameFor` | Function | Converts a script's file path into a PascalCase class name, suitable for use in code generation or component naming. |

## 3. Implementation Details & Side Effects
- **Core Logic:** Path normalization involves segmenting the input, sanitizing separators, and ensuring the resulting path ends in `.ts` if it doesn't already. Tree building recursively iterates through path segments, creating or traversing nodes to represent the directory hierarchy. Class name generation uses regex to extract word boundaries and capitalizes them.
- **Side Effects:** None. The functions operate purely on string inputs and return structured data or boolean values.
- **Error Handling:** `normalizeScriptPath` explicitly returns `null` for invalid inputs (empty, `.` or `..` segments). `classNameFor` uses non-null assertion (`!`) on `scriptPath.split('/').pop()` which assumes the input path is never empty, relying on upstream validation.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [src/app/api/models/omega-api.models.ts](/src/app/api/models/omega-api.models.ts)