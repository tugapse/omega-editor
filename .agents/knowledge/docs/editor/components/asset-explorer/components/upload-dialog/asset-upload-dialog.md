# AssetUploadDialogComponent (`src/editor/components/asset-explorer/components/upload-dialog/asset-upload-dialog.ts`)

This component manages the user interface and logic for uploading multiple files into a specified folder within the asset explorer, handling conflicts and progress tracking.

## Look here to
- determine if this component is the correct place to handle file upload initiation for the current folder.
- understand how file name conflicts are detected when uploading assets.
- see how the upload process is throttled and executed concurrently.
- find out how to change the default conflict resolution strategy for uploaded files.
- check the conditions under which the upload dialog emits a finished or closed event.

## Not here
- The definition of upload conflict modes: found in [app/api/models/omega-api.models.md](/app/api/models/omega-api.models.md).
- The core logic for uploading a single asset: handled by [AssetService](/app/api/services/asset.service.md).
- The mechanism for translating strings: managed by [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initializing Upload Queue
1. `ngOnInit` checks `initialFiles()` input; if files exist, it calls `add()` to populate the `rows` signal.
2. `add(files: File[])` adds new files to the `rows` signal, setting initial state to 'ready' and default conflict choice to 'rename', provided `running()` is false.

### Starting the Upload Process
1. `start()` checks if `running()` or `invalid()` is true; if so, it exits.
2. It filters `rows` to create a `queue` of files in 'ready' or 'error' state.
3. It launches `CONCURRENCY` workers using `Promise.all`.
4. Each worker iteratively calls `uploadOne(row)` until the queue is empty.
5. After all workers complete, `running()` is set to false, `done()` is set to true, and `finished` emits the summary if uploads occurred.
6. If `failed()` is false, `closed` emits.

### Uploading a Single File
1. `uploadOne(row)` first checks for conflicts using `conflict(row)`.
2. If a conflict exists and `row.choice` is 'skip', the row state is set to 'skipped', and `null` is resolved.
3. Otherwise, it determines the `mode` ('replace' or 'rename') based on the conflict and `row.choice`.
4. The row state is set to 'uploading', and `api.uploadAssetWithProgress` is called.
5. Progress updates are handled via `HttpEventType.UploadProgress` by patching the row's progress.
6. Upon `HttpEventType.Response`, the row state is set to 'done', and the virtual path is resolved and returned.
7. Errors are caught, setting the row state to 'error' and logging the error message.

## Changing it
### Adjusting Concurrency Limit
1. Change the constant `CONCURRENCY` at the top of the file to a new integer value.
2. This change directly affects how many files are processed simultaneously in `start()`.

### Modifying Conflict Detection Logic
1. Modify the `conflict(row: UploadRow)` method.
2. This method relies on `namesIn()` input and `destination(row)` logic.
3. If you change how `namesIn()` is used, ensure the logic in `conflict()` correctly checks against the provided names for the calculated destination.

## Contracts & pitfalls
- The `namesIn()` input function must correctly map a folder path to an array of existing names for case-insensitive checking.
- The `destination(row)` method relies on `uploadFolder` (from `../../asset-paths`) to correctly determine the target folder structure based on `folder()` and `sortByType()`.
- The `start()` method relies on `conflict(row)` to correctly determine if a conflict exists before proceeding to upload.
- If `finished` emits, the `paths` array contains the virtual paths returned by the successful HTTP responses.

## Configuration
No configuration.
