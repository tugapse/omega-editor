# AssetTree (`src/editor/assets/explorer/asset-tree.ts`)

This file provides static methods for managing, transforming, and querying the structure of assets (files and folders) displayed in the explorer UI.

## Look here to
- Convert a raw `AssetLike` object from the API into a UI-ready `FileEntry`.
- Determine if a specific asset should display a thumbnail picture.
- Build the complete hierarchical `FolderNode` structure from flat lists of files and folders.
- Find all direct file and folder entries contained within a specific folder path.
- Search all assets (files and folders) by a case-insensitive query string.
- Sort an array of `AssetEntry` objects based on name, type, size, or modification date.

## Not here
- The definition of asset types or path manipulation logic: handled by `./asset-types` and `./asset-paths`.
- The raw asset data structure: provided by the API context (`AssetLike`).
- The specific UI rendering logic for displaying assets.

## How it works
### Building the Folder Tree
1. Call `AssetTree.folderPaths(files, folders)` to gather all unique folder paths implied by files and explicit folders.
2. Sort these paths to ensure deterministic construction.
3. Iterate through the sorted paths, creating a `FolderNode` for each path.
4. Use a `Map` (`nodes`) to track nodes and link children to their parents using `AssetPaths.parent(path)`.
5. Recursively call `sortTree` on the root node to ensure children are sorted by name.
6. Return the resulting root `FolderNode`.

### Retrieving Entries in a Folder
1. Iterate over all known `folderPaths`.
2. Identify subfolders whose parent path matches the input `folder`.
3. Filter the input `files` array to find files whose parent path matches the input `folder`.
4. Combine the list of subfolders and files and return them as `AssetEntry[]`.

### Searching Assets
1. Trim and lowercase the input `query`. If empty, return an empty array.
2. Filter `folderPaths` to find paths whose base name contains the query (case-insensitive). Map these to `FolderEntry`.
3. Filter `files` to find files whose name contains the query (case-insensitive).
4. Combine the resulting folders and files and return the array.

## Changing it
### Modifying how `AssetLike` maps to `FileEntry`
1. Update the logic within `AssetTree.toFile` to handle new fields or change default derivations for `name` or `type`.
2. Ensure that any new asset type requires corresponding updates in `./asset-types`.

### Changing the Folder Tree Construction Logic
1. Modify `AssetTree.folderPaths` if the definition of a "necessary folder" needs to change (e.g., excluding certain paths).
2. Adjust the sorting logic within `AssetTree.build` if the desired ordering of folders/files in the tree changes.

## Contracts & pitfalls
- `AssetTree.toFile` assumes `AssetPaths.baseName` and `AssetPaths.parent` correctly interpret `virtualPath` and `originalPath`.
- `AssetTree.build` relies on the sorted order of paths to correctly establish parent-child relationships in the `FolderNode` structure.
- `AssetTree.sort` enforces that folders always appear before files, regardless of the sorting key.
- `AssetTree.search` performs case-insensitive matching on names but does not search within file content.

## Configuration
No configuration.
