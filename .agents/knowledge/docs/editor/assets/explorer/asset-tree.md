# AssetTree (`src/editor/assets/explorer/asset-tree.ts`)

This file provides static utility methods for converting raw asset data into structured UI entries, building hierarchical folder trees, and performing searches/sorting on asset listings.

## Look here to
- convert raw API asset data into the `FileEntry` format for UI display
- generate the complete, navigable `FolderNode` structure from file paths
- find all folders implied by a list of files and explicit folder paths
- search for assets (files or folders) whose names contain a specific query string
- sort an array of `AssetEntry` objects by name, type, size, or modification date
- generate the path segments for a breadcrumb navigation element

## Not here
- The definition of `AssetTypes` or `AssetPaths` utilities (see `./asset-types` and `./asset-paths`).
- The specific data structure definitions for `FileEntry`, `FolderEntry`, or `AssetEntry`.

## How it works
### Building the Folder Tree
1. Call `AssetTree.folderPaths(files, folders)` to determine all unique folder paths required, starting from the root path "".
2. Sort these paths using `folderPaths` output, prioritizing shallower paths first.
3. Iterate through the sorted paths, creating a `FolderNode` for each path.
4. For each path, locate its parent path using `AssetPaths.parent()` and append the new node to the parent's `children` array in the `nodes` map.
5. Recursively call `sortTree(root)` to ensure children are sorted by name according to locale comparison.
6. Return the root `FolderNode`.

### Retrieving Entries in a Folder
1. Iterate over all known `folderPaths` to identify subfolders whose parent path matches the input `folder`.
2. Filter the input `files` array to find files whose parent path matches the input `folder`.
3. Combine the identified subfolders and files into an array of `AssetEntry` objects and return it.

### Searching Assets
1. Trim and lowercase the input `query`. If empty, return an empty array.
2. Filter `folderPaths` to find paths whose base name contains the lowercase query. Map these to `FolderEntry` objects.
3. Filter the input `files` array to find files whose name contains the lowercase query.
4. Combine the resulting folder entries and file entries and return the combined array.

## Changing it
### Modifying Asset Conversion Logic
1. Update the logic within `AssetTree.toFile(asset: AssetLike)` to map new fields from `AssetLike` to the corresponding `FileEntry` properties.
2. Ensure any new field requires a sensible default value if `asset.field` is null or undefined.

### Changing Folder Tree Construction Order
1. Modify the sorting logic within `AssetTree.build` by altering the comparison function used in `[...AssetTree.folderPaths(files, folders)].sort(...)`.
2. If changing the sorting criteria affects how children are ordered, also review the `sortTree` recursive sorting logic.

## Contracts & pitfalls
- `AssetTree.toFile` assumes `asset.virtualPath` is available if `asset.filename` is missing to derive the `name`.
- `AssetTree.folderPaths` relies on `AssetPaths.parent()` correctly traversing up the path hierarchy.
- `AssetTree.build` relies on the input `files` array containing all necessary file data to define the structure correctly.
- `AssetTree.sort` enforces that folders always appear before files, regardless of the sorting `key`.

## Configuration
No configuration.
