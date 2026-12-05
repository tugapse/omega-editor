## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **script-workspace.ts** | [code-editor/script-workspace.ts](/code-editor/script-workspace.ts) |

This component defines constants and utility functions necessary for managing and interacting with user-defined script assets within the code editor environment. Its primary responsibility is to provide mechanisms for path manipulation, asset identification, and constructing a hierarchical tree structure representing the project's script files and folders.

This file serves as a core utility module for the code editor's file system abstraction. It interfaces with external asset models defined in [app/api/models/omega-api.models.md] to validate assets and uses the `WorkspaceNode` structure to build the navigable view for the user. It acts as a service layer for script asset organization.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SCRIPTS_DIR` | Constant | String literal defining the root directory for user scripts. |
| `ENTRY_SCRIPT` | Constant | String literal specifying the primary entry point script name. |
| `BUNDLE_DIR` | Constant | String literal defining the directory where compiled bundles are saved. |
| `BUNDLE_FILE` | Constant | String literal defining the name of the compiled script bundle file. |
| `BUNDLE_PATH` | Constant | Concatenated path to the final compiled script bundle. |
| `isScriptAsset` | Function | Checks if a given asset, based on its virtual path, belongs to the script directory and has a `.ts` or `.js` extension. |
| `toScriptPath` | Function | Strips the `SCRIPTS_DIR` prefix from a virtual path if it exists, returning the relative script path. |
| `normalizeScriptPath` | Function | Cleans user input string into a valid, relative script path (always ending in `.ts`), returning `null` if the input is invalid (empty, `.` or `..`). |
| `buildWorkspaceTree` | Function | Constructs a `WorkspaceNode` tree structure from an array of script paths, organizing them into folders and files. |
| `classNameFor` | Function | Converts a script file path into a PascalCase class name suitable for code generation. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `buildWorkspaceTree` function iterates over provided script paths, splitting them by `/` to traverse and build a nested tree structure represented by `WorkspaceNode`. `normalizeScriptPath` handles path sanitization by replacing backslashes, filtering empty segments, and ensuring the path ends with `.ts`.
- **Side Effects:** None. The functions operate purely on input strings and return data structures.
- **Error Handling:** `normalizeScriptPath` explicitly returns `null` if the input segments are empty or contain `.` or `..`, serving as a controlled failure mechanism for invalid paths.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [app/api/models/omega-api.models.md] (for `AssetResponse`), [code-editor/asset-code.models.md] (for `WorkspaceNode`).
