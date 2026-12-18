# OmegaDropzoneComponent (`src/editor/assets/explorer/components/omega-dropzone.component.ts`)

This component provides a visual drag-and-drop zone interface for users to upload assets, supporting both drag-and-drop events and file selection via a hidden input.

## Look here to
- How do I trigger the file picker dialog programmatically?
- Where is the logic for handling files dropped via drag-and-drop?
- How can I modify the visual appearance when the dropzone is being dragged over?
- What is the mechanism for emitting the list of dropped files?

## Not here
- The specific implementation details of reading dropped files: handled by `DroppedFilesReader` ([../dropped-files-reader.md]).
- The internationalization strings: managed by `scoped` from ([../../../../i18n/i18n.md]).
- The structure of the asset drag interaction: related to `AssetDrag`.

## How it works
### Drag and Drop Flow
1. The user drags files over the component, triggering `onDragOver`, which prevents default behavior and sets `isDragging` to true.
2. If the user releases the files over the component, `onDrop` is triggered.
3. `onDrop` prevents default behavior, sets `isDragging` to false, and checks if `AssetDrag.hasFiles(event)` is true.
4. If files exist, `onDrop` emits a `Promise<DroppedFiles>` by calling `DroppedFilesReader.read(event.dataTransfer)`.

### File Picker Flow
1. The user clicks the dropzone container, triggering `triggerFilePicker()`.
2. `triggerFilePicker()` programmatically clicks the hidden `<input type="file">` element referenced by `fileInput`.
3. When the user selects files, the `onFileSelected` method fires.
4. `onFileSelected` checks for files, resolves a `Promise` containing files processed by `DroppedFilesReader.loose(input.files)`, and emits this promise via `filesDropped`.

## Changing it
### Modifying the visual state on drag
1. Update the CSS styles within the component's template definition.
2. Modify the host binding in `@Component` to change when `isDragging()` is set to true or false.

### Changing the file reading logic for drops
1. Modify the call within `onDrop` to use a different reader function instead of `DroppedFilesReader.read(event.dataTransfer)`.
2. Ensure the new reader function returns a value compatible with `Promise<DroppedFiles>`.

## Contracts & pitfalls
- The `filesDropped` output emits a `Promise<DroppedFiles>`, meaning consumers must handle asynchronous resolution.
- The component relies on `AssetDrag.hasFiles(event)` to determine if the drop event contains valid files before attempting to read them.
- The component resets the input value (`input.value = ''`) in `onFileSelected` to allow subsequent file selections from the same input element.

## Configuration
No configuration.
