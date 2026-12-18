# upload-rows.spec.ts (`src/editor/assets/explorer/components/upload-dialog/upload-rows.spec.ts`)

This file contains unit tests for the `UploadRows` component, specifically verifying its logic for determining destination paths, handling file name conflicts, and managing file type transformations.

## Look here to
- verify how `UploadRows.destination` resolves the target folder for a given file row.
- check the logic within `UploadRows.conflicting` for identifying duplicate file names across multiple rows.
- confirm the behavior when a TIFF file is processed and renamed to a PNG.
- test how file name conflicts are resolved when multiple rows share the same name.

## Not here
- The implementation details of `UploadRows` itself (which is imported from `./upload-rows`).
- The definition of the `File` object used in the test setup.

## How it works
### Testing destination resolution
1. A test case calls `UploadRows.destination` with a file row and a root configuration (`ROOT`).
2. The function determines the destination based on whether the file is in a subfolder or at the root, respecting `sortByType` in the configuration.

### Testing TIFF to PNG renaming
1. A test case creates a TIFF row and asserts that its name is transformed to `.png` and a flag (`fromTiff`) is set to true.
2. `UploadRows.destination` is called on this transformed row to confirm its placement.
3. `UploadRows.conflicting` is called to check for conflicts involving the transformed file.

### Testing name conflict detection
1. A test case provides a function (`names`) that simulates existing names in the project for specific folders.
2. `UploadRows.conflicting` is called, passing the simulated names, and the test asserts which row IDs are flagged as conflicting based on the simulated names.

### Testing conflict resolution
1. Two rows with the same name are passed to `UploadRows.conflicting`.
2. The test asserts that the later row ID is returned as conflicting, unless the first row is marked with a state of 'error'.

## Changing it
### Modifying destination logic for root files
1. Modify the test case expecting `UploadRows.destination(row(1, 'a.png'), ROOT)` to assert a different destination path.
2. If the underlying logic in `./upload-rows` needs changing, update the corresponding test assertions here to reflect the new expected behavior.

### Adjusting conflict resolution rules
1. Modify the test case for conflict resolution to change the expected output of `UploadRows.conflicting` when two rows share a name.
2. If the rule regarding 'error' state needs adjustment, update the assertion in the test case involving `state: 'error'`.

## Contracts & pitfalls
- The test setup relies on `UploadRows.create` correctly instantiating a row object that includes a `File` object.
- `UploadRows.conflicting` relies on the provided `names` function accurately reflecting the project's existing file names for the given folder.
- The test for conflict resolution assumes that the second row in `UploadRows.conflicting` is the one that should be flagged if both are identical and valid.

## Configuration
No configuration.
