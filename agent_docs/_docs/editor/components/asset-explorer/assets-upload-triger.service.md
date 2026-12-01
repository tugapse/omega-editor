## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetsUploadTriggerService | [src/editor/components/asset-explorer/assets-upload-triger.service.ts](/src/editor/components/asset-explorer/assets-upload-triger.service.ts) |

This service is responsible for programmatically triggering and managing the lifecycle of a modal component used for uploading assets. Its primary function is to instantiate the `OmegaUploadModalComponent` in a detached manner, allowing it to overlay the application globally, and then manage the communication pipeline for when the user confirms or cancels the upload process.

Architecturally, this service acts as a controller or facade layer for asset ingestion. It abstracts the complex process of dynamically rendering a modal, handling view attachment/detachment via `ApplicationRef`, and translating component events (`confirmed`, `closed`) into a standardized `Observable<StagedAssetResult[]>` stream that consumers can subscribe to.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `openUploadDialog(targetVirtualPath: string)` | Method | Spawns the modern staging modal overlay. Returns an Observable that emits an array of `StagedAssetResult` upon successful import, or completes without value if canceled. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service uses Angular's dependency injection (`inject`) to obtain `ApplicationRef` and `EnvironmentInjector`. It programmatically creates an instance of `OmegaUploadModalComponent` using `createComponent`. It then sets the `targetFolderColumn` input and subscribes to the component's `confirmed` and `closed` outputs. The component's host view is attached to the application's view tree and appended to `document.body` to ensure global visibility.
- **Side Effects:** Mutates global state by appending the component's DOM element to `document.body` and interacts with the Angular application view tree via `appRef.attachView` and `appRef.detachView`.
- **Error Handling:** The service relies on the component's internal event emissions (`confirmed`, `closed`) to signal completion. No explicit try/catch blocks are present for external errors; completion is signaled via `result$.complete()`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`
- **Internal:** [OmegaUploadModalComponent](/src/editor/components/omega-upload-modal.component.ts)