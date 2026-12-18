# asset-paths.spec.ts (`editor/assets/explorer/asset-paths.spec.ts`)

This file contains unit tests for the asset path utility functions, including type derivation, name manipulation, folder tree building, and file listing logic.

## Look here to
- verify the expected asset type derived from a file extension (e.g., 'wood.PNG' should be 'image').
- test how `AssetPaths.split` separates a filename into its base and extension.
- check the logic for finding the next available unique name when creating new assets (`AssetPaths.free`).
- confirm that `AssetTree.entriesIn` correctly lists and sorts assets within a specific directory.
- validate how trashed files are associated with their original parent folder.

## Not here
- The core implementation of asset path utilities: these are tests for functions like `AssetPaths.split` and `AssetPaths.renamed`.
- The definition of `FileEntry` or `AssetLike`: these are imported from `./asset-paths`.
- The main application entry point or routing logic: this is a test file.

## How it works
### Testing AssetType Derivation
1. The test suite calls `AssetTypes.ofName` with various path strings (e.g., 'wood.PNG', 'ship.fbx').
2. It asserts that the returned asset type matches the expected type based on the file extension.

### Testing Name Splitting and Renaming
1. The test suite calls `AssetPaths.split` with a path string.
2. It asserts the returned object contains the correct `base` and `ext`.
3. It calls `AssetPaths.renamed` to test renaming logic, asserting the resulting string matches expectations.

### Testing Name Validation
1. The test suite calls `AssetPaths.nameError` with various inputs (valid/invalid names).
2. It asserts that the function returns `null` for valid names and a non-null value for invalid names.

### Testing Free Name Generation
1. The test suite calls `AssetPaths.free` providing a base name and a list of existing names.
2. It asserts the returned name is the next available unique name according to the specified numbering scheme.

### Testing Generated File Status and Containment
1. The test suite calls `AssetPaths.isGenerated` and `AssetPaths.isInside` with specific paths.
2. It asserts boolean outcomes based on whether the path is considered generated or contained within a specified directory.

### Testing Upload Folder Sorting
1. The test suite calls `AssetPaths.uploadFolder` with a filename and optional context.
2. It asserts the returned folder name matches the expected default folder ('Textures', 'Models') or an empty string.

### Testing Folder Tree Construction
1. The test suite calls `file` to create `FileEntry` objects from paths.
2. It calls `AssetTree.build` with these files and explicit folder lists.
3. It asserts properties of the resulting `AssetTree`, including its name and the structure of its children.

### Testing Directory Listing and Sorting
1. The test suite creates `FileEntry` objects and extracts folder paths using `AssetTree.folderPaths`.
2. It calls `AssetTree.entriesIn` to get entries for a directory.
3. It calls `AssetTree.sort` and `AssetTree.search` on the entries, asserting the resulting order and search results.

### Testing Breadcrumb and Format Utilities
1. The test suite calls `AssetTree.breadcrumb` with a path and game name.
2. It asserts the returned array structure matches the expected breadcrumb sequence.
3. It calls `AssetFormat.bytes` with various byte counts and asserts the formatted string output.

## Changing it
### Modifying Asset Type Derivation Rules
1. Update the test cases within the `it('derives types from extensions like the API', ...)` block to include new file extensions and their corresponding expected types.
2. Ensure the underlying logic in `AssetTypes.ofName` (not visible here) is updated to recognize the new extensions.

### Changing Name Validation Rules
1. Modify the inputs in the `it('validates names', ...)` test block to test new edge cases for valid or invalid names.
2. Update the validation logic in `AssetPaths.nameError` to reflect the new rules.

## Contracts & pitfalls
- The `file` helper function relies on `path.split('/').pop()!` to get the filename; this will throw if the input `path` is an empty string.
- `AssetTree.build` relies on the provided list of folders being the canonical set for the tree structure.
- `AssetTree.sort` has specific sorting behaviors (e.g., folder priority) that must be maintained when modifying sorting logic.
- `AssetPaths.uploadFolder` has specific default mappings (e.g., 'rock.png' -> 'Textures') that define the repository's asset organization scheme.

## Configuration
No configuration.
