# QualityDocument (`src/editor/quality/quality-document.ts`)

This file manages the reading, writing, and discovery of project-specific quality profile settings, typically found in `.quality` files.

## Look here to
- How to find the active quality profile file within a list of project files?
- What is the default set of quality profiles when creating a new quality file?
- How to parse the text content of a quality file into a `QualityProfileSet`?
- How to serialize a `QualityProfileSet` back into the required file text format?

## Not here
- The definition of `QualityProfiles`, `QualityProfileSet`, or `RenderQuality` (see `omega-game-engine`).
- The specific structure of asset kinds (see [editor/assets/explorer/asset-kinds.md](/editor/assets/explorer/asset-kinds.md)).
- The general logic for reading/writing documents (see [editor/assets/documents/editor-document.md](/editor/assets/documents/editor-document.md)).

## How it works
### Finding the active quality file
1. Call `QualityDocument.find(files)` with the project files array.
2. Filter the files to include only those ending with the quality file extension (`.quality`).
3. Sort the resulting files alphabetically by `virtualPath`.
4. Return the first element of the sorted array (the one with the lexicographically smallest path).

### Reading quality profiles from text
1. Call `EditorDocuments.read(text, FORMAT)` using the provided text and the defined quality format.
2. Pass the resulting data to `QualityProfiles.read()` to obtain the `QualityProfileSet`.

### Writing quality profiles to text
1. Call `EditorDocuments.write(FORMAT, set)` using the provided `QualityProfileSet` to generate the file content string.

### Generating default profiles
1. Define a list of `RenderQuality` levels (`Low` through `Ultra`).
2. Map these levels to create profile entries, using `PreviewQuality.preset(q)` for overrides.
3. Set `desktop` and `mobile` defaults based on `RenderQuality.High` and `RenderQuality.Low`, respectively.

## Changing it
### Changing the default quality presets
1. Modify the `levels` array within `QualityDocument.defaults()` to include or exclude `RenderQuality` values.
2. Adjust the hardcoded `desktop` and `mobile` defaults within `QualityDocument.defaults()` if the baseline quality needs to shift.

### Changing the file extension or folder name
1. Update `QualityDocument.FOLDER` to point to a new directory path.
2. Update `QualityDocument.NAME` to reflect the new file naming convention.

## Contracts & pitfalls
- The file discovery logic relies on lexicographical sorting of `virtualPath` to determine precedence among multiple `.quality` files.
- `QualityDocument.read` throws a `DocumentError` if the input text is not recognized as a quality file or if the file is newer than the editor state.
- `QualityDocument.find` assumes that if multiple files match the extension, the one appearing first after sorting by path is the intended active profile.

## Configuration
No configuration.
