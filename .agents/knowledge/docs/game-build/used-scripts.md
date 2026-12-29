# UsedScripts (`src/game-build/used-scripts.ts`)

This file determines the complete set of scripts required for a game by analyzing project files, package dependencies, and scene/prefab class names.

## Look here to
- determine which scripts are included in a game build given project files and scene names
- understand how script dependencies are resolved across project files and packages
- find out which scripts are considered part of the project's own code versus external packages
- trace the logic for including scripts referenced by class names in scenes/prefabs

## Not here
- The definition of what constitutes a package script: see [editor/assets/packages/package-scripts.md].
- How script metadata is read from a source file: see [code-editor/script-metadata-source.md].
- How script paths are categorized (package vs. project): see [code-editor/script-paths.md].

## How it works
### Calculating Used Scripts
1. Initialize `all` map with all project files.
2. Identify `packaged` scripts by filtering `files` using `ScriptPaths.isOfPackage`.
3. Generate `byName` list by calling `PackageScripts.byClassName` on the packaged scripts.
4. Initialize `used` set and `queue` with non-package project files.
5. Add package scripts whose metadata kind is 'code' to the `queue`.
6. Add package scripts whose class names are present in the input `names` set to the `queue`.
7. While `queue` is not empty:
    a. Pop a `path` from the `queue`. If already in `used`, continue.
    b. Add `path` to `used`.
    c. Push all imports from the script at `path` (using `PackageScripts.imports`) onto the `queue`.
    d. Push package scripts whose source code contains the class names from the input `names` set onto the `queue`.
8. Return a `Map` containing only the files from the original `files` map whose paths are present in the `used` set.

## Changing it
### Modifying dependency resolution logic
1. Adjust the filtering logic in step 2 of the flow to change how package scripts are identified.
2. If changing package identification, ensure that `ScriptPaths.isOfPackage` in [code-editor/script-paths.ts] is updated or that the filtering logic here is adapted.
3. If changing how class names trigger inclusion, modify the logic in step 6 or step 7d.

## Contracts & pitfalls
- The script name registered for a package is only known at runtime, which affects the initial queuing logic.
- The inclusion check for class names relies on string inclusion (`source.includes(q + name + q)`), which is sensitive to quoting style ('"', "'", '`').
- The process relies on `ScriptMetadataSource.read(source).kind` being correctly populated for package scripts.

## Configuration
No configuration.
