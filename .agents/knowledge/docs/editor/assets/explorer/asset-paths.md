# AssetPaths (`src/editor/assets/explorer/asset-paths.ts`)

This file provides pure, testable utility functions for manipulating and validating asset paths, names, and folder structures used by the Asset Explorer component.

## Look here to
- validate a new asset name against editor naming conventions
- determine the correct folder path for a new asset upload
- calculate the parent directory path from a full asset path
- generate the new name after an asset rename operation
- check if a given path resides within the editor's generated content folder
- find a unique, non-conflicting name for a new asset

## Not here
- The definition of asset types or kinds: found in [editor/assets/explorer/asset-kinds.md](/editor/assets/explorer/asset-kinds.md).
- The structure of the API response data: defined in the `AssetLike` interface here, but the source data comes from the API.
- The implementation of internationalization lookups: handled by the `scoped` function from [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Path Manipulation Flow
1. Call `AssetPaths.join(folder, name)` to combine a parent folder path and an item name into a full path.
2. Call `AssetPaths.parent(path)` to derive the directory path leading up to the item in `path`.
3. Call `AssetPaths.baseName(path)` to extract the final component (file or folder name) from `path`.

### Name Validation Flow
1. Call `AssetPaths.nameError(name)` to check if `name` adheres to naming rules.
2. If validation passes, use `AssetPaths.renamed(oldName, newBase, isFolder)` to construct the new name, preserving the original extension if it's a file.

### Conflict Resolution Flow
1. Call `AssetPaths.free(name, taken)` to find a unique name.
2. This function iterates, using `AssetPaths.split(name)` to separate the base name and extension, and appends ` (i)` to the base name until a name not present in the `taken` set is found.

### Upload Folder Determination Flow
1. Call `AssetPaths.uploadFolder(currentFolder, fileName, sortAtRoot)`.
2. If `currentFolder` is provided or `sortAtRoot` is false, `currentFolder` is returned immediately.
3. Otherwise, `AssetKinds.ofExtension(AssetPaths.extension(fileName))` determines the appropriate folder, returning it or an empty string if no folder is assigned.

## Changing it
### Modifying Path Joining Logic
1. Modify `AssetPaths.join(folder, name)` if path separators need to change (e.g., from `/` to `\`).
2. Ensure any consuming code that relies on the current path format is updated.

### Changing Generated Folder Name
1. Update the constant `GENERATED_FOLDER` to reflect a new build output directory.
2. Verify that any logic relying on `AssetPaths.isGenerated(path)` correctly interprets the new folder name.

## Contracts & pitfalls
- Paths are defined as virtual paths without a leading slash; the project root is represented by `""`.
- `FolderEntry` assumes `missing` and `deletedAt` are `undefined` for folders, which must be respected by template consumers.
- `AssetPaths.nameError` relies on `tr` from [i18n/i18n.md](/i18n/i18n.md) for localized error messages; ensure the keys (`error.name_empty`, etc.) are present in the locale files.
- The `free` function assumes that if a name is taken, the base name can be reliably stripped of trailing ` (N)` patterns using regex.

## Configuration
No configuration.
