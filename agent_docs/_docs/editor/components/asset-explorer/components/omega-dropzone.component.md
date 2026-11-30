## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| OmegaDropzoneComponent | [editor/components/asset-explorer/components/omega-dropzone.component.ts](/editor/components/asset-explorer/components/omega-dropzone.component.ts) |

This component provides a user interface element designed to accept file drops or trigger a native file selection dialog. Its primary responsibility is to manage the visual state of a dropzone (e.g., hover, dragging) and emit a list of selected `File` objects when files are dropped onto the area or selected via the browse button.

It functions as a specialized UI component within the asset explorer context. It exposes its functionality via the `filesDropped` output, allowing parent components to process the received files. It relies on Angular's lifecycle hooks and signals to manage user interaction states.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `filesDropped` | Output | Emits an array of `File` objects when files are successfully dropped or selected. |
| `isDragging` | Signal | A reactive signal indicating whether the component is currently being dragged over. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component listens for `dragover`, `dragleave`, and `drop` events on the host element to manage the `isDragging` signal, providing visual feedback. It also exposes a method, `triggerFilePicker()`, which programmatically clicks a hidden `<input type="file">`. When files are selected via the input, `onFileSelected` captures them, and `emitFileList` converts the `FileList` to an array before emitting it through `filesDropped`.
- **Side Effects:** Interacts with the DOM by triggering native browser file input selection and handling drag-and-drop events, which involves browser-level filesystem interaction simulation.
- **Error Handling:** Basic checks are performed in `onFileSelected` and `onDrop` to ensure `event.dataTransfer?.files` or `input.files` exist before attempting to emit data.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None