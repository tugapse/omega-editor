## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Asset Paths Helpers | /editor/components/asset-explorer/asset-paths.ts |

This component provides a collection of pure, testable utility functions and data structures necessary for managing and displaying assets within the Asset Explorer view. Its primary responsibility is to normalize, transform, and navigate asset metadata—such as converting raw API responses into structured entries, determining file types from extensions, and building hierarchical folder trees.

This module functions as a core utility layer within the application's data handling pipeline. It consumes raw asset data (like `AssetLike`) and transforms it into structured representations (`FileEntry`, `FolderEntry`) suitable for UI rendering. It interfaces with the broader application by providing standardized ways to query, sort, and represent the project's file system structure, which is consumed by components like the main explorer view.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `FileEntry` | Interface | Represents a single file as displayed in the explorer, including metadata like path, size, and type. |
| `FolderEntry` | Interface | Represents a directory within the explorer, containing only name and path information. |
| `AssetEntry` | Type | A union type representing either a `FileEntry` or a `FolderEntry`. |
| `FolderNode` | Interface | Defines the structure for a hierarchical tree node, containing a name, path, and an array of children. |
| `AssetLike` | Interface | A minimal shape mirroring the API's asset response structure required by the explorer. |
| `SortKey` | Type | Defines the permissible keys used for sorting asset entries ('name', 'type', 'size', 'modified'). |
| `GENERATED_FOLDER` | Constant | A string constant representing the folder name for editor-generated files ('Build'). |
| `TYPE_LABELS` | Constant | A map from asset type strings to human-readable UI labels. |
| `TYPE_ICONS` | Constant | A map from asset type strings to corresponding Font Awesome icon classes. |
| `extensionOf` | Function | Extracts the file extension from a given filename string. |
| `assetTypeOf` | Function | Determines the standardized asset type string based on a file's name extension. |
| `typeLabel` | Function | Retrieves the user-friendly label for a given asset type string. |
| `typeIcon` | Function | Retrieves the icon class name for a given asset type string. |
| `splitName` | Function | Splits a filename into its base name and its extension. |
| `joinPath` | Function | Concatenates a folder path and a file name, handling the root case. |
| `parentPath` | Function | Returns the directory path immediately containing the given path. |
| `baseName` | Function | Extracts the final component (file or folder name) from a full path. |
| `isInside` | Function | Checks if a given path is either the folder itself or located within it. |
| `isGenerated` | Function | Checks if a path falls within the editor's designated generated folder. |
| `nameError` | Function | Validates a name string against a set of disallowed characters and patterns, returning an error message or null. |
| `renamedName` | Function | Calculates the resulting name after a rename operation, preserving the original extension if applicable. |
| `freeName` | Function | Generates a unique name by appending numeric suffixes (e.g., (1), (2)) if the initial name is already in use. |
| `uploadFolder` | Function | Determines the correct destination folder for an uploaded file based on its type and current context. |
| `toFileEntry` | Function | Converts an `AssetLike` API response object into the internal `FileEntry` structure. |
| `allFolderPaths` | Function | Calculates a set of all unique folder paths implied by a list of file paths and explicit folder paths. |
| `buildFolderTree` | Function | Constructs the complete, sorted `FolderNode` tree structure from lists of files and folders. |
| `entriesIn` | Function | Retrieves all `AssetEntry` objects (files and subfolders) directly contained within a specified folder path. |
| `searchEntries` | Function | Filters and returns all `AssetEntry` objects whose name matches a given query string, case-insensitively. |
| `sortEntries` | Function | Sorts a list of `AssetEntry` objects based on a specified `SortKey` and direction. |
| `entryKey` | Function | Generates a unique key string for an asset entry, distinguishing between files and folders. |
| `breadcrumb` | Function | Generates an array of path segments representing the navigational path to a given folder. |
| `formatBytes` | Function | Converts a raw byte count number into a human-readable string (e.g., "1.2 MB"). |
| `formatDate` | Function | Converts an ISO date string into a localized, readable date and time string. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component relies heavily on string manipulation (path splitting, prefix checking) and mapping lookups (`TYPE_BY_EXTENSION`, `TYPE_LABELS`). Functions like `buildFolderTree` use iterative traversal and sorting algorithms to construct the hierarchy, while `freeName` employs a loop to ensure uniqueness against a provided set of taken names.
- **Side Effects:** None. All functions are pure; they operate solely on input parameters and return new data structures without modifying external state, filesystem, or network resources.
- **Error Handling:** `nameError` explicitly checks for empty names, leading/trailing spaces, reserved characters, and invalid sequences like `..`, returning a descriptive string error or `null` if the name is valid. Other functions handle missing data (e.g., `null` or `undefined` in `AssetLike`) by providing sensible defaults (e.g., `0` for size, `''` for paths).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** None.
