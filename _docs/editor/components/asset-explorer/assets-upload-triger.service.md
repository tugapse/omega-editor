## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **AssetsUploadTriggerService** | [src/editor/components/asset-explorer/assets-upload-triger.service.ts](/src/editor/components/asset-explorer/assets-upload-triger.service.ts) |

This service is responsible for managing the lifecycle and presentation of the asset upload dialog component. Its primary responsibility is to provide a mechanism to trigger this dialog, allowing users to upload files related to a specific project and folder structure. It handles the complex task of dynamically instantiating and attaching this dialog component to the DOM, ensuring it appears "on top of everything."

Architecturally, this service functions as a centralized utility layer within the application. It acts as a controller for the presentation logic of the upload dialog, abstracting the direct interaction with Angular's component rendering system (`ApplicationRef`, `EnvironmentInjector`) away from the calling components. It exposes an observable stream that emits a summary upon successful upload or completion.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `UploadDialogOptions` | Interface | Defines the configuration required to open the upload dialog, including project ID, folder details, a function to determine allowed file names, and optional initial files. |
| `AssetsUploadTriggerService.openUploadDialog` | Method | Opens the upload dialog, returning an Observable that emits an `UploadSummary` when the upload process is complete or the dialog is closed. If the dialog is already open, it adds files to the existing instance and completes immediately. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service manages the state of an open dialog instance (`this.open`). When `openUploadDialog` is called, it checks if a dialog is active. If not, it uses `createComponent` to instantiate `AssetUploadDialogComponent`, sets its inputs, attaches it to `document.body`, and subscribes to its `finished` and `closed` events to manage the observable stream and clean up the view. If a dialog is already open, it mutates the existing instance by adding files and immediately completes the returned observable.
- **Side Effects:** Mutates global state by appending the component's host view to `document.body`. It also calls `this.appRef.detachView` and `ref.destroy()` to clean up the view when the dialog closes.
- **Error Handling:** The service relies on the `Subject` mechanism. The observable stream completes when the dialog signals closure (`ref.instance.closed.subscribe`), ensuring the caller receives a terminal signal, regardless of whether the upload succeeded or failed within the dialog's internal logic.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`
- **Internal:** [AssetUploadDialogComponent](/src/editor/components/upload-dialog/asset-upload-dialog.ts)