# DroppedFilesReaderSpec (`editor/assets/explorer/dropped-files-reader.spec.ts`)

This file contains unit tests for the `DroppedFilesReader` functionality, simulating various scenarios of dropped files and folders to verify correct path extraction and filtering.

## Look here to
- verify how `DroppedFilesReader.read` handles complex folder hierarchies and batching.
- check the filtering logic for hidden, system, and empty files within dropped folders.
- confirm that `DroppedFilesReader.read` continues processing even when individual file reads fail.
- test the behavior of `DroppedFilesReader.read` when provided a `DataTransfer` object with only a `files` array.
- understand the constraints on folder names accepted by the reader via `DroppedFilesReader.safeFolderName`.

## Not here
- The core implementation of file reading or path resolution: this is a test file.
- The definition of `DroppedFiles` or `FileSystemEntry`: these are imported from `./dropped-files-reader`.
- The actual logic for reading files from a `File` object: this is mocked in the test setup.

## How it works
### Testing folder hierarchy and batching
1. A test case constructs a nested folder structure using `folderEntry` and `fileEntry`.
2. It calls `DroppedFilesReader.read` with a `DataTransfer` object containing the structure.
3. The test asserts that the resulting list of paths, when sorted, matches the expected hierarchy, including the top-level folder name.

### Testing batch reading limits
1. A test constructs a folder containing 250 mock files.
2. It calls `DroppedFilesReader.read` and asserts that the resulting items array contains exactly 250 entries, verifying batch processing works correctly.

### Testing file filtering
1. A test case constructs a folder containing various files, including hidden (`.DS_Store`), system (`Thumbs.db`), empty (`empty.txt`), and valid files.
2. It calls `DroppedFilesReader.read` and asserts that only the valid files are present in the resulting paths, and that `dropped.ignored` correctly counts the filtered items.

### Testing read failure resilience
1. A test mocks a file entry whose `file` method throws an error.
2. It calls `DroppedFilesReader.read` and asserts that the valid files are still processed, `dropped.ignored` is incremented, and `console.warn` is called.

### Testing data transfer completion
1. A test simulates an early termination of the drop event by manually emptying the `data.items` array while `DroppedFilesReader.read` is running.
2. It asserts that the reader processes all entries available up to the point of interruption.

### Testing plain file list input
1. A test calls `DroppedFilesReader.read` with a `DataTransfer` object containing only a `files` array (no `items`).
2. It asserts that the resulting paths correctly reflect the files in the `files` array.

## Changing it
### Modifying file filtering rules
1. Locate the test case `it('leaves out hidden, system and empty files inside folders, and counts them')`.
2. Adjust the mock entries passed to `folderEntry` to test new inclusion/exclusion criteria.
3. Verify the expected value for `dropped.ignored` and the resulting paths.

### Changing folder name sanitization
1. Locate the test case `it('makes folder names the API accepts')`.
2. Modify the input strings passed to `DroppedFilesReader.safeFolderName` to test new edge cases for path compatibility.
3. Ensure the expected output matches the desired sanitization logic.

## Contracts & pitfalls
- The `DroppedFilesReader.read` function expects a `DataTransfer` object, which can be `null` or lack the `items` property, as shown in the test case using `null` input.
- The reader assumes that if `i.folder` exists in an item, it represents the parent directory path structure.
- File reading failures are caught, logged via `console.warn`, and the process continues, incrementing `dropped.ignored`.
- Folder names must pass through `DroppedFilesReader.safeFolderName` to be compatible with the underlying API.

## Configuration
No configuration.
