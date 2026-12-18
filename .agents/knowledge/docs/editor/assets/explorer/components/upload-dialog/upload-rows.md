# UploadRows (`src/editor/assets/explorer/components/upload-dialog/upload-rows.ts`)

This file defines the data structures and static methods necessary to manage the state, destination, and conflict detection for files within the upload dialog.

## Look here to
- determine the final destination folder for a file being uploaded based on `UploadTarget` settings.
- identify which uploaded rows conflict with existing names in a target folder.
- see how a file's name is determined, especially when converting from TIFF to PNG.
- understand the possible states a file row can be in during the upload process.

## Not here
- The definition of `UploadItem` or its structure ([../../dropped-files-reader.md]).
- The logic for how TIFF files are identified ([@editor/assets/tiff/tiff-files.md]).
- The logic for converting TIFF names to PNG names ([@editor/assets/tiff/tiff-converter.md]).

## How it works
### Creating a new row
1. `UploadRows.create` is called with an `id` and an `UploadItem`.
2. It checks if the file name matches a TIFF using `TiffFiles.matches`.
3. If it is a TIFF, the `name` is set to the PNG name derived from `TiffConverter.pngName`; otherwise, the original file name is used.
4. A new `UploadRow` is returned with state 'ready'.

### Determining the upload destination folder
1. `UploadRows.destination` is called with a `row` and an `UploadTarget`.
2. If the `row.folder` is present, the destination is calculated by joining `target.folder` and `row.folder` using `AssetPaths.join`.
3. If `row.folder` is empty, the destination is determined by `AssetPaths.uploadFolder`, which considers `target.sortByType`.

### Detecting name conflicts
1. `UploadRows.conflicting` iterates over all `rows` provided.
2. For each row, it calculates the `folder` using `UploadRows.destination`.
3. It initializes or retrieves the set of existing names (`namesIn(folder)`) for that folder, converting them to lowercase.
4. It checks if the row's name (lowercased) is in the existing names set; if so, the row ID is added to the conflicts set.
5. If the row is not 'skipped' or 'error', its name is added to the set of names for that folder.

## Changing it
### Modifying how TIFF names are handled
1. Update `UploadRows.create` to use a different logic or call a different function to derive the name when `TiffFiles.matches` returns true.
2. Ensure the new name generation logic is compatible with the expected `UploadRow` structure.

### Changing the folder sorting behavior for loose files
1. Modify the logic within `UploadRows.destination` to alter how `AssetPaths.uploadFolder` is called, specifically by changing the boolean passed for `target.sortByType`.

## Contracts & pitfalls
- `UploadRows.conflicting` relies on `namesIn(folder)` providing a complete list of names already in use for the given folder, including those from project files.
- Name comparisons in `UploadRows.conflicting` are case-insensitive (using `.toLowerCase()`).
- `UploadRows.destination` assumes `AssetPaths.join` and `AssetPaths.uploadFolder` correctly handle path construction based on `UploadTarget`.

## Configuration
No configuration.
