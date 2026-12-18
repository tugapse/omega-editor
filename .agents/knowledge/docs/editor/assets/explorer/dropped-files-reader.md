# DroppedFilesReader (`src/editor/assets/explorer/dropped-files-reader.ts`)

This file is responsible for reading files and folders dropped onto the page, correctly reconstructing their full paths relative to the drop event.

## Look here to
- How to process a dropped folder structure into a list of `UploadItem`s?
- What are the rules for sanitizing file or folder names before they are used?
- How to handle the initial reading of dropped items from the `DataTransfer` object?
- What causes files to be counted in the `ignored` count?

## Not here
- The main application entry point or overall routing logic ([main.md](/main.md)).

## How it works
### Reading initial drop items
1. The `DroppedFilesReader.read(transfer)` method iterates over `transfer?.items`.
2. If an item is a directory (`item.kind === 'file'` but `entry?.isDirectory` is true), it is added to `entries`.
3. If an item is a file, it is added to `loose`.
4. If no entries or loose files exist, it falls back to using `transfer?.files`.
5. `DroppedFilesReader.readEntries(entries, loose)` is called to process the collected items.

### Walking dropped folders
1. `DroppedFilesReader.readEntries(entries, loose)` merges the results of loose files and recursively calls `DroppedFilesReader.walk` for each dropped folder entry.
2. `DroppedFilesReader.walk(entry, parent)` checks if the entry is a directory or a file.
3. If it is a directory, `DroppedFilesReader.children` is called to get its contents, and `DroppedFilesReader.walk` is recursively called for each child, building the path using `parent` and `safeFolderName(entry.name)`.
4. If it is a file, it resolves the `File` object and checks if `file.size` is truthy; if so, it returns an `UploadItem`.
5. If any read operation fails, `console.warn` is called, and a result with `ignored: 1` is returned.

### Reading directory contents
1. `DroppedFilesReader.children(folder)` creates a reader on the `folder` entry.
2. It loops, reading batches of entries using `reader.readEntries()`.
3. The loop terminates when an empty batch is returned, and the collected entries are sorted by name.

## Changing it
### Modifying how folder names are sanitized
1. Update the regular expression or replacement logic within `DroppedFilesReader.safeFolderName(name)`.
2. Ensure any consuming code that relies on the output of `safeFolderName` is updated if the sanitization rules change.

### Changing which files are ignored
1. Modify the `SYSTEM_FILES` Set constant to include or exclude specific system files.
2. If you need to change the logic for skipping hidden files, modify the `DroppedFilesReader.isHidden(name)` method.

## Contracts & pitfalls
- `DataTransfer.files` lists a dropped folder as a single unreadable file, requiring the use of `entries` API for folder traversal.
- `DroppedFilesReader.safeFolderName` replaces invalid characters with `_` and collapses multiple dots (`..`) to `_`.
- `DroppedFilesReader.walk` skips entries whose names start with `.` or are in `SYSTEM_FILES` when they are inside another folder (`parent` is defined).
- The browser empties `DataTransfer` after the drop event, so `read()` must be called before any asynchronous operations that might delay the event.
- Empty files are explicitly ignored by the logic in `DroppedFilesReader.walk`.

## Configuration
No configuration.
