## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Asset Paths Helpers | [src/editor/components/asset-explorer/asset-paths.ts](/src/editor/components/asset-explorer/asset-paths.ts) |

This module provides a comprehensive set of pure utility functions and data structures necessary for managing and displaying assets within the Asset Explorer view. Its primary responsibility is to normalize, transform, and navigate asset paths, convert raw API data into structured UI representations, and determine asset metadata like type and folder hierarchy.

This component acts as a core utility layer within the Asset Explorer subsystem. It defines the data contracts (`FileEntry`, `FolderEntry`, `AssetEntry`, `FolderNode`) that bridge the raw data received from the asset API (`AssetLike`) to the structured data required by the UI. It supports complex operations like tree building, searching, and sorting, making it a foundational data processing service for the explorer.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `FileEntry` | Interface | Represents a single file as displayed in the explorer, including metadata like size, path, and type. |
| `FolderEntry` | Interface | Represents a folder entry in the explorer, containing name and path. |
| `AssetEntry` | Type | A union type representing either a `FileEntry` or a `FolderEntry`. |
| `FolderNode` | Interface | Defines the structure for a hierarchical folder tree, containing a name, path, and array of children. |
| `AssetLike` | Interface | Minimal shape of the API's `AssetResponse` that the explorer requires for data mapping. |
| `SortKey` | Type | Defines the valid keys used for sorting asset entries: 'name', 'type', 'size', or 'modified'. |
| `GENERATED_FOLDER` | Constant | A string constant representing the name of the folder containing editor-generated files ('Build'). |
| `TYPE_BY_EXTENSION` | Constant | A map linking file extensions (e.g., 'png', 'ts') to their corresponding internal asset types (e.g., 'image', 'code'). |
| `TYPE_LABELS` | Constant | A map providing human-readable names for asset types (e.g., 'scene' $\rightarrow$ 'Scene'). |
| `TYPE_ICONS` | Constant | A map providing Font Awesome icon names corresponding to asset types. |
| `DEFAULT_FOLDERS` | Constant | A map specifying default destination folders for uploads based on asset type. |
| `extensionOf` | Function | Extracts the file extension from a given filename string. |
| `assetTypeOf` | Function | Determines the asset type string for a given filename based on its extension. |
| `typeLabel` | Function | Retrieves the human-readable label for a given asset type string. |
| `typeIcon` | Function | Retrieves the Font Awesome icon name for a given asset type string. |
| `splitName` | Function | Splits a filename into its base name and its extension. |
| `joinPath` | Function | Concatenates a folder path and a file/folder name into a full path. |
| `parentPath` | Function | Returns the directory path of a given file or folder path. |
| `baseName` | Function | Extracts the final component (name) from a full path. |
| `isInside` | Function | Checks if a given path is located within a specified folder path. |
| `isGenerated` | Function | Checks if a given path resides within the editor's generated folder ('Build'). |
| `nameError` | Function | Validates a proposed name against a set of naming conventions and returns an error message or null. |
| `renamedName` | Function | Calculates the resulting name after a rename operation, preserving extensions for files. |
| `freeName` | Function | Generates a unique name by appending numerical suffixes (e.g., `(1)`, `(2)`) if the proposed name is already in use. |
| `uploadFolder` | Function | Determines the appropriate folder for an upload, either the current folder or a type-specific default folder. |
| `toFileEntry` | Function | Converts an API-like asset object (`AssetLike`) into the structured `FileEntry` format. |
| `allFolderPaths` | Function | Computes a set of all unique folder paths implied by a list of files and explicit folders. |
| `buildFolderTree` | Function | Constructs the complete, sorted, hierarchical `FolderNode` tree structure from file paths and explicit folders. |
| `entriesIn` | Function | Retrieves all `AssetEntry` objects (files and subfolders) directly contained within a specified folder path. |
| `searchEntries` | Function | Filters and returns all `AssetEntry` objects whose name contains a given query string (case-insensitive). |
| `sortEntries` | Function | Sorts an array of `AssetEntry` objects based on a specified `SortKey` and direction. |
| `entryKey` | Function | Generates a unique string key for an asset entry, distinguishing between files (by ID) and folders (by path). |
| `breadcrumb` | Function | Generates an array representing the path components leading up to a specified folder. |
| `formatBytes` | Function | Converts a raw byte count number into a human-readable string (e.g., "1.5 MB"). |
| `formatDate` | Function | Converts an ISO date string into a localized, readable date and time string. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The module implements several distinct logical flows: path manipulation (e.g., `parentPath`, `joinPath`), data transformation (e.g., `toFileEntry` mapping `AssetLike` to `FileEntry`), hierarchical construction (`buildFolderTree` using `allFolderPaths`), and sorting/searching logic (`sortEntries`, `searchEntries`). Name generation (`freeName`) uses iterative checking against a provided set of used names to ensure uniqueness.
- **Side Effects:** None. All functions are pure; they operate only on input parameters and return new data structures or values.
- **Error Handling:** `nameError` provides explicit validation checks for empty names, spaces, reserved characters, and specific forbidden patterns, returning a descriptive error string or `null`. Date formatting handles invalid ISO strings by returning the original string.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** None.