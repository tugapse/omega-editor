# AssetUploadDialogComponent (`src/editor/assets/explorer/components/upload-dialog/asset-upload-dialog.ts`)

This component manages the entire lifecycle of uploading assets dropped into the explorer, handling concurrency, conflict resolution, and progress tracking.

## Look here to
- How to trigger the asset upload process from an external source
- Where to configure the maximum number of concurrent uploads (CONCURRENCY)
- How to change the logic for handling name conflicts during upload
- Where to modify the behavior when TIFF files are encountered during upload
- How to programmatically control whether 3D models are imported as prefabs
- How to read the initial set of files dropped into the dialog

## Not here
- The definition of `UploadConflictMode`: found in [app/api/models/omega-api.models.md](/app/api/models/omega-api.models.md).
- The implementation of the asset upload API call: found in [app/api/services/asset.service.ts](/app/api/services/asset.service.md).
- The logic for converting TIFF files: found in [editor/assets/tiff/tiff-converter.ts](/editor/assets/tiff/tiff-converter.md).
- The structure of the UI rows and conflict choices: found in ./upload-rows.md.

## How it works
### Initializing from Dropped Files
1. The component initializes by checking `initialFiles()`.
2. If `initialFiles()` resolves to `DroppedFiles`, the `receive` method is called.
3. `receive` increments the `reading` count, awaits the promise, updates `ignored` count, and calls `add` with the resulting `items`.
4. `reading` is decremented in the `finally` block.

### Adding Files to Queue
1. The `add` method is called with `UploadItem[]`.
2. If `running()` is true, the method exits immediately.
3. `done` is set to false.
4. New `UploadRow` objects are created for each item and appended to the existing rows (excluding those already 'done' or 'skipped').

### Starting the Upload Process
1. The `start` method checks if `running()`, `reading()`, or `invalid()` are true; if so, it returns early.
2. `running` is set to true.
3. A queue of rows (state 'ready' or 'error') is filtered.
4. `Promise.all` is used to launch `CONCURRENCY` workers.
5. Each worker iteratively calls `uploadOne` until the queue is empty.
6. After all workers complete, `running` is set to false and `done` is set to true.
7. If successful uploads occurred, `finished` emits the summary.
8. If no failures occurred (`!failed()`), `closed` emits.

### Uploading a Single File
1. `uploadOne` checks for a conflict. If a conflict exists and `row.choice` is 'skip', the row state is set to 'skipped' and null is returned.
2. If a conflict exists and the choice is 'replace' or 'rename', the appropriate `UploadConflictMode` is determined. Otherwise, 'fail' is used.
3. The row state is set to 'uploading'.
4. If `row.fromTiff` is true, `TiffConverter.toPng` is called; failure sets the state to 'error'.
5. `api.uploadAssetWithProgress` is called, subscribing to progress events to update the row's progress signal.
6. Upon `HttpEventType.Response`, the state is set to 'done', and the virtual path is resolved and returned.
7. On HTTP error, the state is set to 'error', and null is returned.

## Changing it
### Modifying the Concurrency Limit
1. Change the constant `CONCURRENCY` at the top of the file.
2. No other files need modification as this is a local constant.

### Changing TIFF Conversion Behavior
1. Modify the `try...catch` block within `uploadOne` to change how TIFF conversion errors are handled (e.g., logging differently, setting a different error state).
2. No other files need modification.

### Adjusting Conflict Resolution Logic
1. Modify the logic inside `uploadOne` where `mode` is determined based on `row.choice` when a conflict is present.
2. If the logic relies on the `ConflictChoice` enum, ensure the enum definition in [app/api/models/omega-api.models.md](/app/api/models/omega-api.models.md) is consistent.

## Contracts & pitfalls
- The `namesIn` input function must provide case-insensitive checks for existing names within the target folder.
- The `start()` method will exit early if `reading()` is greater than 0, meaning uploads cannot start while files are still being read from dropped folders.
- The `uploadOne` method relies on `TiffConverter.toPng` succeeding or failing cleanly to update the row state correctly.
- The `closed` event is only emitted if `failed()` is zero, meaning a successful completion does not guarantee the dialog closes if errors occurred.

## Configuration
No configuration.
