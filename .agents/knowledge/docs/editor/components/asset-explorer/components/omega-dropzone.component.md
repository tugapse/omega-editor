# OmegaDropzoneComponent (`editor/components/asset-explorer/components/omega-dropzone.component.ts`)

This component provides a visual dropzone area within the Asset Explorer for users to drag-and-drop files or trigger a native file selection dialog.

## Look here to
- Implement drag-and-drop functionality for files into the asset explorer area.
- Change the visual appearance or styling of the dropzone when a file is being dragged over it.
- Modify the behavior when a user clicks the dropzone area to open the file picker.
- Change the internationalization keys used for the placeholder text (e.g., 'label.drag_files_here').
- Adjust how the component emits the list of dropped files to its parent.

## Not here
- The definition of the internationalization scope used for translation: ([i18n/i18n.md](/i18n/i18n.md)).
- The specific logic for handling the files after they are dropped (this component only emits the list).

## How it works
### Triggering File Picker
1. User clicks the dropzone container, which calls `triggerFilePicker()`.
2. `triggerFilePicker()` programmatically clicks the hidden `<input type="file">` element.
3. The native file selection dialog opens.
4. When the user selects files, the `onFileSelected($event)` method is called.
5. `onFileSelected()` extracts the `FileList` and calls `emitFileList()`.
6. `emitFileList()` converts the `FileList` to an array and emits it via the `filesDropped` output.

### Drag and Drop Handling
1. When a file enters the dropzone area, `onDragOver()` is triggered, which calls `event.preventDefault()` and sets `isDragging` to true.
2. When the file leaves the dropzone area, `onDragLeave()` is triggered, which sets `isDragging` to false.
3. When a file is dropped, `onDrop()` is triggered, which sets `isDragging` to false, extracts the files from `event.dataTransfer`, and calls `emitFileList()` if files exist.

## Changing it
### Changing the visual feedback on drag
1. Modify the CSS rules within the component's `styles` block targeting `:host.is-dragging .dropzone-container`.
2. Adjust the values for `border-color`, `background-color`, or `box-shadow` to change the active state appearance.

### Changing the file selection mechanism
1. Modify the `triggerFilePicker()` method to change how the hidden input is accessed or triggered.
2. If changing the input type or attributes, update the `<input>` tag in the template.

## Contracts & pitfalls
- The component relies on the `i18n` scoped function (`tr`) being available and correctly initialized for translations to render.
- The `filesDropped` output expects an array of `File` objects (`File[]`).
- The `onFileSelected` method explicitly resets `input.value = ''` after selection to allow subsequent file picks, which must be maintained.
- The component uses `ChangeDetectionStrategy.Eager`, meaning state changes (like `isDragging`) are immediately reflected without explicit change detection triggers from the parent.

## Configuration
No configuration.
