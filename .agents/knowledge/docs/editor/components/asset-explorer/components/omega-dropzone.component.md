## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| OmegaDropzoneComponent | [editor/components/asset-explorer/components/omega-dropzone.component.ts](/editor/components/asset-explorer/components/omega-dropzone.component.ts) |

This component provides a user interface element designed to accept files either through drag-and-drop or by triggering a native file picker dialog. Its primary responsibility is to capture `File` objects dropped onto or selected via this zone and emit them to consuming parts of the application.

It functions as a specialized input widget within the asset explorer view, acting as a gateway for file ingestion. It integrates with the broader system by exposing the `filesDropped` output, allowing parent components to process the received assets, potentially feeding them into workflows managed by components like [AssetExplorerComponent](/editor/components/asset-explorer/components/asset-explorer.component.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `filesDropped` | Output | Emits an array of `File` objects when files are successfully dropped or selected. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages two primary input mechanisms: listening for `dragover`, `dragleave`, and `drop` events to handle file drops, and providing a method (`triggerFilePicker`) to programmatically activate a hidden `<input type="file">`. When files are captured from either source, they are converted to an array and emitted via the `filesDropped` output.
- **Side Effects:** Interacts with the DOM by listening to native browser events (`dragover`, `drop`, `click` on the container) and programmatically triggering the file input element.
- **Error Handling:** The component checks if `event.dataTransfer?.files` exists and has a length greater than zero before emitting files during a drop event. It also checks for files in the input event during selection.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [omega-dropzone.component.ts](/editor/components/asset-explorer/components/omega-dropzone.component.ts)
