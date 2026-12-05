## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetUploadDialogComponent | /editor/components/asset-explorer/components/upload-dialog/asset-upload-dialog.ts |

This component manages the user interface and logic for uploading multiple files simultaneously within the asset explorer context. Its primary responsibility is to handle file selection, track upload progress, manage naming conflicts, and coordinate the actual asset transfer to the project structure. It provides a mechanism for users to decide how to handle files that already exist in the target directory (rename, replace, or skip).

Architecturally, this component functions as a specialized service/controller layer within the asset explorer feature set. It orchestrates interactions with the backend via [AssetService](/app/api/services/asset.service.md) to perform uploads, while also utilizing [ModelImportService](/editor/components/asset-explorer/components/upload-dialog/model-import.service.md) to determine if uploaded models should be automatically registered as prefabs. It exposes its results via the `finished` output.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `AssetUploadDialogComponent` | Class | Manages the state and lifecycle of the asset upload process. |
| `UploadSummary` | Interface | Defines the summary data emitted upon completion, including counts and paths. |
| `finished` | Output | Emits an `UploadSummary` when the upload process completes. |
| `closed` | Output | Emits `void` when the dialog is closed, either manually or upon successful completion. |
| `projectId` | Input | Required string identifying the project context for uploads. |
| `folder` | Input | String specifying the target folder path, defaults to project root if empty. |
| `folderLabel` | Input | String providing a human-readable label for the target folder. |
| `namesIn` | Input | A function that takes a folder path and returns an array of existing names in that folder. |
| `initialFiles` | Input | An array of `File` objects to start the upload process with. |
| `setImportModels` | Method | Allows external control over whether uploaded 3D models should be automatically imported as prefabs. |
| `cancel` | Method | Stops the ongoing upload process and emits the `closed` event. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component maintains an array of `UploadRow` objects, tracking the state (ready, uploading, done, etc.) and progress of each file. Uploads are executed concurrently using a fixed worker pool size (`CONCURRENCY = 3`). Before initiating an upload, it checks for naming conflicts using the provided `namesIn` function and the calculated destination path. The core upload logic relies on subscribing to an HTTP progress event stream provided by `AssetService`.
- **Side Effects:** Interacts with the network via `AssetService.uploadAssetWithProgress` to transfer files. It reads configuration implicitly via injected services.
- **Error Handling:** Upload failures are caught within the subscription, setting the row state to 'error' and storing a descriptive error message derived from the network error. The component uses `Promise.all` to manage concurrent workers and only emits `closed` if no rows ultimately end in an 'error' state.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common/http`
- **Internal:** [app/api/models/omega-api.models.md](/app/api/models/omega-api.models.md), [app/api/services/asset.service.md](/app/api/services/asset.service.md), [editor/components/asset-explorer/components/upload-dialog/omega-dropzone.component.md](/editor/components/asset-explorer/components/upload-dialog/omega-dropzone.component.md), [editor/components/asset-explorer/components/upload-dialog/asset-paths.ts](/editor/components/asset-explorer/components/upload-dialog/asset-paths.ts), [editor/components/asset-explorer/components/upload-dialog/assets-explorer.service.ts](/editor/components/asset-explorer/components/upload-dialog/assets-explorer.service.md), [editor/components/asset-explorer/components/upload-dialog/model-import.service.md](/editor/components/asset-explorer/components/upload-dialog/model-import.service.md)
