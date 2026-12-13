# AssetsUploadTriggerService (`src/editor/components/asset-explorer/assets-upload-triger.service.ts`)

This service manages the lifecycle of the `AssetUploadDialogComponent`, allowing it to be opened on top of the application and emitting a summary upon completion.

## Look here to
- How to trigger the asset upload dialog for a specific project and folder.
- What happens if the upload dialog is already open when `openUploadDialog` is called.
- How to provide initial files or custom file name logic when opening the dialog.
- Where to find the `UploadSummary` object emitted after a successful upload.

## Not here
- The definition of `UploadSummary` or `AssetUploadDialogComponent` itself (see `./components/upload-dialog/asset-upload-dialog`).
- Global application configuration settings (see [environment.md](/environment.md)).

## How it works
### Opening a new upload dialog
1. `openUploadDialog` is called with `UploadDialogOptions`.
2. The service checks if `this.open` is null (i.e., no dialog is currently open).
3. If null, `createComponent` instantiates `AssetUploadDialogComponent`.
4. Input properties (`projectId`, `folder`, `folderLabel`, `namesIn`, `initialFiles`) are set on the component reference.
5. The component's `finished` observable is subscribed to, and when it emits a `summary`, it is passed to the returned `Subject`.
6. The component's `closed` observable is subscribed to; upon emission, the subject is completed, the view is detached via `this.appRef.detachView`, and the service state (`this.open`) is reset to null.
7. The component view is attached to the document body using `this.appRef.attachView` and appended to `document.body`.
8. The returned `Subject`'s observable is returned to the caller.

### Handling an already open dialog
1. `openUploadDialog` is called, and `this.open` is not null.
2. If `options.files` are provided, they are added to the existing dialog instance via `this.open.instance.add(options.files)`.
3. The returned `Subject` is immediately completed, and the observable is returned.

## Changing it
### Modifying how an existing dialog handles new files
1. Modify the logic inside the `if (this.open)` block within `openUploadDialog`.
2. Ensure `options.files` are correctly processed by calling `this.open.instance.add(options.files)`.
3. No other files need to change as this path bypasses component creation.

### Changing the dialog's lifecycle management
1. Modify the subscription logic for `ref.instance.closed` inside `openUploadDialog`.
2. Adjust the cleanup steps: `this.appRef.detachView(ref.hostView)`, `ref.destroy()`, and setting `this.open = null`.
3. This change affects how the dialog is removed from the DOM and service state.

## Contracts & pitfalls
- The service assumes `AssetUploadDialogComponent` correctly implements `finished` and `closed` observables.
- If `openUploadDialog` is called rapidly, the logic handles subsequent calls by adding files to the existing dialog, but the caller must be aware that the returned observable will complete immediately without waiting for the dialog's natural completion.
- The component view is manually appended to `document.body` via `(ref.hostView as any).rootNodes[0] as HTMLElement`, which relies on specific DOM structure assumptions.

## Configuration
No configuration.
