# ProjectSettingsDocument (`src/editor/project/project-settings-document.ts`)

This file manages the specific file operations—finding, reading, and writing—for the project settings document within the editor environment.

## Look here to
- how to locate the project settings file among a list of files
- how to deserialize the raw text content into a `ProjectSettings` object
- how to serialize a `ProjectSettings` object back into file content
- what the expected file name and folder structure for project settings are

## Not here
- the definition of `ProjectSettings` or `ProjectSettingsData` ([runtime/project-settings.md]).
- the general mechanism for reading/writing documents ([editor/assets/documents/editor-document.md]).
- the definition of asset kinds and extensions ([editor/assets/explorer/asset-kinds.md]).

## How it works
### Finding the project settings file
1. `ProjectSettingsDocument.find(files)` filters the input `files` array to find entries whose `virtualPath` ends with the project extension.
2. It then sorts these matching files lexicographically by `virtualPath` and returns the first element.

### Reading the settings file
1. `ProjectSettingsDocument.read(text)` first uses `EditorDocuments.read(text, FORMAT)` to parse the raw `text` using the project document format.
2. The resulting data is passed to `ProjectSettingsData.read()` to construct and return a `ProjectSettings` object.

### Writing the settings file
1. `ProjectSettingsDocument.write(settings)` takes a `ProjectSettings` object.
2. It uses `EditorDocuments.write(FORMAT, settings)` to serialize the settings object into a string representation, which is then returned.

## Changing it
### Changing the project settings file name or location
1. Modify `ProjectSettingsDocument.NAME` or `ProjectSettingsDocument.FOLDER` to change the expected file name or directory.
2. Update any logic in `ProjectSettingsDocument.find` if the extension used in the `.endsWith()` check needs to change.

## Contracts & pitfalls
- `ProjectSettingsDocument.find` assumes that if multiple files match the extension, the one lexicographically first by path is the correct one.
- `ProjectSettingsDocument.read` relies on `EditorDocuments.read` correctly interpreting the document format (`FORMAT`).
- `ProjectSettingsDocument.write` relies on `EditorDocuments.write` correctly serializing the `ProjectSettings` structure.

## Configuration
No configuration.
