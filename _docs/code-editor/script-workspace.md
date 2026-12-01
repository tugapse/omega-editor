## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Script Workspace Utilities | [src/code-editor/script-workspace.ts](/src/code-editor/script-workspace.ts) |

This component provides a set of utility functions necessary for managing and interpreting script assets within the code editor environment. Its primary responsibility is to normalize, validate, and structure paths related to user-defined scripts, allowing the editor to correctly map virtual file paths to usable internal representations.

It functions as a core utility service layer within the editor's asset handling pipeline. It interfaces with asset models like [AssetResponse](/src/app/api/models/omega-api.models.md) to determine script validity and constructs the hierarchical structure required for the editor's side panel, which is represented by the [WorkspaceNode](/src/code-editor/asset-code.models.md) type.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SCRIPTS_DIR` | Constant | Directory path prefix for all user scripts. |
| `ENTRY_SCRIPT` | Constant | The name of the primary script file expected to export the `Game` class. |
| `BUNDLE_DIR` | Constant | Directory where the compiled script bundle is saved. |
| `BUNDLE_FILE` | Constant | The filename of the compiled script bundle. |
| `BUNDLE_PATH` | Constant | The full path to the compiled script bundle. |
| `isScriptAsset` | Function | Checks if a given asset, based on its `virtualPath`, resides within the designated scripts directory and has a `.ts` or `.js` extension. |
| `toScriptPath` | Function | Strips the `SCRIPTS_DIR` prefix from a virtual path if it starts with it, returning the relative script path. |
| `normalizeScriptPath` | Function | Cleans user input (handling slashes and extensions) into a valid, relative script path string, or returns `null` if the input is invalid (e.g., empty or contains `.`/`..`). |
| `buildWorkspaceTree` | Function | Constructs a hierarchical `WorkspaceNode` tree structure from an array of script paths, organizing them into folders and files. |
| `classNameFor` | Function | Converts a script path into a PascalCase class name suitable for use in code, handling file extensions and ensuring valid naming conventions. |

## 3. Implementation Details & Side Effects
- **Core Logic:** Path normalization involves segmenting input strings, filtering out empty or special directory markers (`.` or `..`), and ensuring the resulting path ends with `.ts`. Tree building iterates over provided paths, splitting them into components, and recursively constructing or traversing the `WorkspaceNode` structure based on path depth.
- **Side Effects:** None. The functions operate purely on input strings and data structures.
- **Error Handling:** `normalizeScriptPath` explicitly returns `null` when input segments are empty or represent directory traversal outside the scope of valid script paths (`.` or `..`).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [AssetResponse](/src/app/api/models/omega-api.models.md), [WorkspaceNode](/src/code-editor/asset-code.models.md).