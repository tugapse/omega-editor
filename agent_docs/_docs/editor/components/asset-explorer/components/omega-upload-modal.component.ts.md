## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **OmegaUploadModalComponent** | [editor/components/asset-explorer/components/omega-upload-modal.component.ts.ts](/editor/components/asset-explorer/components/omega-upload-modal.component.ts.ts) |

This component is responsible for providing a user interface modal that facilitates the batch import of assets into the editor environment. It allows users to drag-and-drop files or browse local storage, staging them before final ingestion. Its primary responsibility is managing the state of these staged items, allowing users to rename them and assign specific asset types before confirmation.

Architecturally, this component functions as a dedicated UI component within the asset explorer workflow. It manages its internal state via Angular Signals (`queue`) and communicates its final actions—either cancellation or successful batch confirmation—to its parent context via output events (`closed` and `confirmed`). It relies on external components like [OmegaDropzoneComponent](/editor/components/asset-explorer/components/omega-dropzone.component.ts.ts) for the file ingestion mechanism.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `StagedAssetResult` | Interface | Defines the structure for a successfully confirmed asset, containing the `File` object, its `customName`, and `assetType`. |
| `LocalStagedItem` | Interface | Defines the internal structure for an asset currently held in the staging queue, including metadata like `id`, `sizeFormatted`, and `assetType`. |
| `targetFolderColumn` | Input | Receives the target folder path as a string, which is displayed in the modal header. |
| `confirmed` | Output | Emits an array of `StagedAssetResult` upon successful batch import confirmation. |
| `closed` | Output | Emits an empty void signal when the user cancels the import process. |
| `queue` | Signal | A read-only signal exposing the current array of `LocalStagedItem` objects waiting for ingestion. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages a staging queue initialized as an empty signal. When files are dropped via `onFilesIngested`, each file is processed to generate a unique ID, infer its asset type based on its extension, and format its size. The queue state is updated atomically. Users can modify the `customName` and `assetType` of items in the queue. Upon confirmation, the queue items are mapped to the `StagedAssetResult` format and emitted.
- **Side Effects:** The component does not interact with the network or filesystem directly; it only manages in-memory state derived from user input (file objects passed via the dropzone).
- **Error Handling:** The component includes a fallback view (`empty-queue-fallback`) when the staging queue is empty, providing user guidance. The `onConfirm` method is conditionally disabled if `queue().length` is zero.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/forms`
- **Internal:** [OmegaDropzoneComponent](/editor/components/asset-explorer/components/omega-dropzone.component.ts.ts)