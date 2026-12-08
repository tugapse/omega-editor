## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **AssetsUploadTriggerService** | [editor/components/asset-explorer/assets-upload-triger.service.ts](/editor/components/asset-explorer/assets-upload-triger.service.ts) |

This component is responsible for managing the lifecycle and presentation of the asset upload dialog within the application. Its primary responsibility is to provide a mechanism to trigger the display of the `AssetUploadDialogComponent` programmatically, allowing external parts of the application to initiate file uploads without direct knowledge of the dialog's internal state.

It functions as a service layer component, acting as a controller for the UI interaction. It abstracts the complexity of dynamically creating, attaching, and managing the dialog component instance, ensuring that the upload process is initiated and its results are observable by consumers, such as those utilizing the [UploadSummary](/editor/components/asset-explorer/assets-upload-triger.service.md) interface.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `UploadDialogOptions` | Interface | Defines the configuration required to open the upload dialog, including project ID, folder details, and file selection logic. |
| `AssetsUploadTriggerService` | Class | Manages the opening and closing of the asset upload dialog. |
| `openUploadDialog(options: UploadDialogOptions): Observable<UploadSummary>` | Method | Opens the upload dialog, passing configuration options. Returns an Observable that emits the `UploadSummary` upon successful completion of the upload process. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service uses Angular's `ApplicationRef` and `EnvironmentInjector` to dynamically create and attach the `AssetUploadDialogComponent` to the `document.body`. It manages the dialog's state by subscribing to `finished` and `closed` events to emit the final `UploadSummary` or complete the observable stream. If the dialog is already open, it merges new files into the existing instance.
- **Side Effects:** Interacts with the DOM by appending the dialog's host view to `document.body` and detaching/destroying it upon closure.
- **Error Handling:** The service relies on the `finished` and `closed` observables from the dialog component to manage its lifecycle and completion.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`
- **Internal:** [editor/components/asset-explorer/assets-upload-triger.service.ts](/editor/components/asset-explorer/assets-upload-triger.service.ts) (Self-reference via component dependency)
