# Asset Paths (`src/editor/components/asset-explorer/asset-paths.ts`)

This file provides pure, testable utility functions and data structures for representing, manipulating, and querying asset paths and entries within the Asset Explorer component.

## Look here to
- Determine the correct asset type for a file based on its extension.
- Find out how to construct the folder tree structure from lists of files and folders.
- Implement logic to check if a given path is inside another specified folder.
- Find the function to generate a unique, non-conflicting name for a file.
- Understand the structure of the `FileEntry` and `FolderEntry` interfaces.
- See how to convert an API's `AssetLike` response into the internal `FileEntry` format.

## Not here
- The implementation of internationalization strings: handled by [i18n/i18n.md](/i18n/i18n.md).
- The definition of the Asset Explorer component itself or its UI logic.

## How it works
### Building the Folder Tree
1. Call `allFolderPaths(files, folders)` to generate a `Set` containing every unique folder path implied by the provided `files` and explicit `folders`.
2. Call `buildFolderTree(files, folders, rootName)`:
    a. Initialize a root `FolderNode` at path `""`.
    b. Iterate over the sorted paths from `allFolderPaths`.
    c. For each path, create a `FolderNode` and map it to its parent's `children` array using `parentPath()`.
    d. Recursively sort the children of every node using `sortTree()`.
    e. Return the root `FolderNode`.

### Searching Entries
1. Call `searchEntries(query, files, folderPaths)`:
    a. Trim and lowercase the input `query`.
    b. Filter `folderPaths` to find paths whose base name includes the query.
    c. Filter `files` to find files whose name includes the query.
    d. Return the combined list of matching folders and files.

### Sorting Entries
1. Call `sortEntries(entries, key, desc)`:
    a. Compare entries based on `kind` (folders first).
    b. If both are files, compare based on the specified `key` ('name', 'type', 'size', or 'modified').
    c. If the key is 'type', use `typeLabel()` for comparison.
    d. Apply descending order if `desc` is true.

## Changing it
### Changing the default upload folder behavior
1. Modify the `DEFAULT_FOLDERS` constant to change where new uploads land by type.
2. Update the logic within `uploadFolder` if the condition for using `DEFAULT_FOLDERS` needs refinement (e.g., changing the `sortAtRoot` default).

### Modifying name validation rules
1. Adjust the regular expression `INVALID_NAME` to allow or disallow specific characters in file/folder names.
2. Update the error messages referenced by `tr()` if the validation failure messages need localization changes (requires changes in [i18n/i18n.md](/i18n/i18n.md)).

## Contracts & pitfalls
- Paths are virtual API paths and should not contain leading slashes; the project root is represented by `""`.
- `FolderEntry` fields `missing` and `deletedAt` must remain `undefined` as per the contract for folders.
- `isInside(path, folder)` relies on the `folder` path being correctly formatted (no trailing slash unless it's the root `""`).
- `typeLabel()` falls back to `TYPE_LABELS['raw']` if an unknown type is passed.
- `toFileEntry()` assumes `asset.originalPath` might be null/undefined and uses `asset.virtualPath` as a fallback for `folder` calculation.

## Configuration
No configuration.
