# ClipNames (`editor/inspectors/animator-clips/clip-names.ts`)

This class provides pure utility methods for deriving and ensuring unique names for animation clips based on file names and existing name sets.

## Look here to
- How to extract the base name from a file path without directory or extension.
- How to generate a list of unique clip names from a set of provided clip names for a specific file.
- How to resolve name collisions by appending numerical suffixes (e.g., "name 2").

## Not here
- Logic for loading animation files or animator data.
- Definitions of what constitutes a "clip" or "animator."

## How it works
### Generating a file stem
1. `ClipNames.stem(fileName)` is called to take a full file path (`fileName`).
2. It splits the path by `/`, takes the last element (the file name).
3. It removes the extension by replacing the last dot and subsequent characters with nothing.
4. If the result is empty, the original `fileName` is returned.

### Generating unique clip names for a file
1. `ClipNames.forFile(fileName, clipNames, taken)` is called with the file name, a list of clip names, and a set of already used names (`taken`).
2. `ClipNames.stem(fileName)` is used to get the base name.
3. It iterates over `clipNames`, calling `ClipNames.unique` for each element.
4. `ClipNames.unique` checks the `taken` set; if the name is present, it increments a counter (starting at 2) and appends it until a unique name is found.
5. The resulting unique name is added to the `used` set for subsequent iterations.

## Changing it
### Modifying how file stems are extracted
1. Change the logic within `ClipNames.stem(fileName)` to alter how the file name is parsed from the path.
2. Verify that the replacement logic (`/\.[^.]+$/`) correctly handles various file extensions.

### Altering name collision resolution
1. Modify `ClipNames.unique(name, taken)` to change the starting number or the suffix format (e.g., from "name 2" to "name-2").
2. Ensure that the logic correctly updates the `taken` set within `ClipNames.forFile` to reflect the new naming scheme.

## Contracts & pitfalls
- The `stem` method assumes the input `fileName` is a string and handles missing file names by returning the original string.
- `ClipNames.forFile` relies on the input `taken` being a `ReadonlySet<string>` for efficient lookups.
- The `unique` method guarantees that any generated name will be unique within the set provided to it, but it does not check against external state.

## Configuration
No configuration.
