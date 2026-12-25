# AssetTree (`src/editor/assets/explorer/asset-tree.ts`)

This file provides static utility methods for constructing, querying, and manipulating the hierarchical structure of assets (files and folders) used by the explorer UI.

## Look here to
- convert raw API asset data into the UI-specific `FileEntry` format
- determine all necessary folder paths from a list of files and explicit folders
- build the complete, sorted folder tree structure from asset paths
- find all files or folders whose name matches a search query
- get all direct children (files and subfolders) within a given folder path
- implement custom sorting logic for asset entries based on name, type, size, or modification date

## Not here
- The definition of asset types or path manipulation logic: handled by `./asset-types` and `./asset-paths`.
- The raw asset data structure: provided as `AssetLike` from the API.
- The final UI rendering logic: this component only generates the structure.

## How it works
### Building the Folder Tree
1. Call `AssetTree.folderPaths(files, folders)` to gather all unique parent and explicit folder paths.
2. Sort these paths to ensure correct traversal order.
3. Iterate through the sorted paths, creating a `FolderNode` for each path and linking it to its parent node in the `nodes` Map.
4. Call `sortTree(root)` recursively to enforce name sorting on children at every level.
5. Return the `root` `FolderNode`.

### Searching Assets
1. Call `AssetTree.search(query, files, folderPaths)` with a query string.
2. If the query is empty, return an empty array.
3. Filter `folderPaths` to find folders whose base name contains the query (case-insensitive).
4. Filter `files` to find files whose name contains the query (case-insensitive).
5. Return the combined array of matching folders and files.

## Changing it
### Changing how assets are converted to UI entries
1. Modify `AssetTree.toFile(asset)` to map new fields from `AssetLike` to the `FileEntry` structure.
2. Ensure any new fields are handled by providing a sensible default value in the mapping logic.

### Altering the folder tree construction algorithm
1. Modify `AssetTree.folderPaths` if the definition of a "necessary folder" needs to change (e.g., including intermediate directories not directly containing files).
2. Adjust the sorting logic within `AssetTree.build` if the path ordering needs to change beyond simple lexicographical/depth sorting.

## Contracts & pitfalls
- `AssetTree.toFile` assumes `asset.virtualPath` is a reliable fallback for `asset.filename` when calculating the name.
- `AssetTree.build` relies on `AssetPaths.parent` correctly resolving paths up to the root (`""`).
- `AssetTree.sort` guarantees folders always precede files, regardless of the `SortKey` used.
- `AssetTree.key` uses `entry.id` for files and `folder:path` for folders; this must remain consistent if other systems rely on this key format.

## Configuration
No configuration.
