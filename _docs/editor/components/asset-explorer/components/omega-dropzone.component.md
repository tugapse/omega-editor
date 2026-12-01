## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| OmegaDropzoneComponent | [editor/components/asset-explorer/components/omega-dropzone.component.ts](/editor/components/asset-explorer/components/omega-dropzone.component.ts) |

This component provides a user interface element designed to facilitate file uploads via drag-and-drop or by triggering a native file picker dialog. Its primary responsibility is to capture `File` objects from the user interaction—whether dropped onto the zone or selected via the input—and emit these files to consuming parts of the application.

It functions as a specialized UI component within the asset explorer context. It manages its own visual state (e.g., `is-dragging`) based on DOM events and exposes the collected files through an output signal, allowing parent components to process the assets without needing direct knowledge of the internal file handling mechanisms.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `filesDropped` | output<File[]> | Emits an array of `File` objects when files are successfully dropped or selected. |
| `isDragging` | signal<boolean> | A reactive signal indicating whether the component is currently being dragged over. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component implements handlers for `dragover`, `dragleave`, and `drop` events to manage the `isDragging` state and capture `FileList` data. It also contains a method, `triggerFilePicker`, which programmatically clicks a hidden `<input type="file">`. When files are selected via the input, `onFileSelected` processes the event, and the files are emitted via `filesDropped`.
- **Side Effects:** Interacts with the DOM by listening to native browser events (`dragover`, `drop`, `click`) and programmatically triggering the file input element.
- **Error Handling:** The `onDrop` and `onFileSelected` methods check if `event.dataTransfer?.files` or `input.files` exist and have a length greater than zero before attempting to emit files, providing a basic safeguard against empty drops/selections.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None