# AssetsUploadTriggerService (`src/editor/assets/explorer/assets-upload-triger.service.ts`)

This service manages the lifecycle and presentation of the asset upload dialog component, allowing external code to trigger and observe the results of an asset upload operation.

## Look here to
- How do I trigger the asset upload dialog for a specific project and folder?
- What happens if I call `openUploadDialog` when the dialog is already visible?
- Where do I configure the folder name lookup function (`namesIn`) for the upload dialog?
- How do I subscribe to the final `UploadSummary` after the dialog closes?

## Not here
- The definition of the upload summary data structure: `UploadSummary` is imported from `./components/upload-dialog/asset-upload-dialog`.
- The logic for reading dropped files: `DroppedFiles` is imported from `./dropped-files-reader`.
- The actual rendering mechanism: The dialog is attached directly to `document.body`.

## How it works
### Opening the Upload Dialog
1. `openUploadDialog` is called with `UploadDialogOptions`.
2. The service checks if `this.open` (the component reference) is already set.
3. If `this.open` exists, the provided files (`options.files`) are passed to the existing dialog instance via `this.open.instance.receive(options.files)`, and the observable immediately completes.
4. If `this.open` is null, a new `AssetUploadDialogComponent` instance (`ref`) is created using `createComponent`.
5. The component is configured with `projectId`, `folder`, `folderLabel`, `namesIn`, and `initialFiles` from the options.
6. The component's `finished` event is subscribed to, which triggers `result$.next(summary)` upon upload completion.
7. The component's `closed` event is subscribed to, which triggers `result$.complete()`, detaches the view, destroys the component, and sets `this.open = null`.
8. The view is attached to the application and appended to `document.body`.
9. `this.open` is set to `ref`, and the resulting observable is returned.

## Changing it
### Modifying the initial file handling for an existing dialog
1. Locate the `if (this.open)` block within `openUploadDialog`.
2. Modify the conditional logic around `if (options.files)` to change how files are merged or processed when the dialog is already open.
3. Ensure the return path (`result$.complete(); return result$;`) remains consistent with the original flow.

## Contracts & pitfalls
- The service relies on the `AssetUploadDialogComponent` exposing `receive(files: Promise<DroppedFiles>)` to handle file additions when the dialog is already open.
- The service assumes that `ref.instance.finished` emits the final `UploadSummary` and `ref.instance.closed` is the definitive signal for completion.
- The dialog view is manually appended to `document.body` and must be detached/destroyed correctly upon closure to prevent memory leaks.

## Configuration
No configuration.
