# script-paths.spec.ts (`code-editor/script-paths.spec.ts`)

This file contains unit tests verifying the functionality of path utilities within the script workspace, including asset filtering, path normalization, tree construction, class name derivation, and script resolution.

## Look here to
- verify if a path is considered a script file under the 'Scripts/' directory structure
- test path normalization for various formatting issues like casing, whitespace, and separators
- check how the workspace tree is built, ensuring folders are prioritized and children are sorted
- confirm the logic for deriving PascalCase class names from file paths
- test the resolution of relative imports within the defined script file structure

## Not here
- The implementation details of `ScriptPaths` or `ScriptBundling` itself; this file only tests them.
- The definition of the script workspace structure; this is inferred by the tests.

## How it works
### Testing script-workspace
1. `it('keeps only code under Scripts/')`: Calls `ScriptPaths.isScript` with various virtual paths to assert correct filtering based on the 'Scripts/' prefix. It also calls `ScriptPaths.fromVirtual` to test path stripping.
2. `it('normalizes typed names')`: Calls `ScriptPaths.normalize` with various input strings to assert correct path normalization, returning `null` for invalid inputs like `../x.ts`.
3. `it('builds a sorted tree, folders first')`: Calls `ScriptPaths.tree` with an array of paths, asserting the resulting tree structure adheres to folder-first, sorted ordering.
4. `it('derives class names')`: Calls `ScriptPaths.className` with specific file paths to assert the correct PascalCase derivation.

### Testing ScriptBundling.resolve
1. `it('resolves relative imports with and without extensions')`: Calls `ScriptBundling.resolve` using a predefined map of files, testing resolution for both file and directory targets, including navigating up directories (`../`).
2. `it('rejects missing files and paths above Scripts/')`: Calls `ScriptBundling.resolve` to assert that `null` is returned when the target path is missing or attempts to navigate outside the allowed root.

## Changing it
### Modifying path filtering logic
1. Adjust the logic within `ScriptPaths.isScript` if the definition of a "script" needs to change (e.g., allowing files outside 'Scripts/').
2. Update the test cases in `it('keeps only code under Scripts/')` to reflect the new expected behavior.

### Changing path normalization rules
1. Modify the implementation of `ScriptPaths.normalize` to handle new path formats (e.g., different separators or casing conventions).
2. Update `it('normalizes typed names')` with new test cases covering the required normalization behavior.

## Contracts & pitfalls
- `ScriptPaths.normalize` returns `null` if the path normalization results in navigating outside the allowed root or if the input is empty/invalid.
- `ScriptPaths.tree` guarantees that folders are processed before files in the resulting children list.
- `ScriptBundling.resolve` strictly enforces that resolved paths must remain within the scope defined by the input files map and cannot navigate above the assumed root.

## Configuration
No configuration.
