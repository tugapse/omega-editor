# script-workspace.spec.ts (`src/code-editor/script-workspace.spec.ts`)

This file contains unit tests verifying the behavior of functions related to script path manipulation, workspace tree building, and script resolution within the code editor context.

## Look here to
- verify if a path is considered a script asset using `isScriptAsset`
- check how paths are normalized using `normalizeScriptPath`
- confirm the structure and sorting logic of the workspace tree built by `buildWorkspaceTree`
- test the logic for deriving class names from file paths using `classNameFor`
- validate how relative imports are resolved by `resolveScript`
- ensure that paths outside the designated script area are rejected by `resolveScript`

## Not here
- The actual implementation of path normalization: found in `./script-workspace`.
- The implementation of script asset checking: found in `./script-workspace`.
- The implementation of script resolution: found in `./browser-compiler.service`.

## How it works
### Testing Script Asset Filtering
The tests call `isScriptAsset` with various virtual paths to confirm that only paths starting under 'Scripts/' are recognized as script assets, and that paths like 'Build/scripts.js' are excluded.

### Testing Path Normalization
`normalizeScriptPath` is tested by passing various inputs (e.g., typed names, paths with mixed separators, redundant slashes) to ensure they are correctly converted to a canonical, TypeScript-friendly path format, returning `null` for invalid inputs.

### Testing Workspace Tree Construction
`buildWorkspaceTree` is tested by providing a list of file names; the test verifies that the resulting tree structure is sorted, prioritizing folders, and that the children within those folders are correctly populated.

### Testing Class Name Derivation
`classNameFor` is tested by providing file paths to confirm the expected PascalCase class name is derived from the filename structure.

### Testing Script Resolution
`resolveScript` is tested by providing a map of files and a starting path; the tests confirm correct resolution of relative imports (e.g., `./behaviours/player` resolves to `behaviours/player.ts`) and the rejection of paths that navigate outside the script root.

## Changing it
### Adjusting Script Asset Scope
To change which paths are considered script assets, modify the logic within the `isScriptAsset` function in `./script-workspace`.
- Update the path prefix check in `./script-workspace`.
- Update the corresponding test case in `src/code-editor/script-workspace.spec.ts` to reflect the new scope.

### Modifying Path Normalization Rules
To change how paths like `../x.ts` are handled, modify `normalizeScriptPath` in `./script-workspace`.
- Adjust the path traversal logic in `./script-workspace`.
- Update the corresponding test case in `src/code-editor/script-workspace.spec.ts` to validate the new behavior.

## Contracts & pitfalls
- `normalizeScriptPath` must return `null` if the path traversal leads outside the expected script root structure.
- `buildWorkspaceTree` relies on the input list being correctly ordered or the internal sorting logic must be robust to achieve the expected folder-first ordering.
- `resolveScript` assumes the provided `files` map contains all necessary targets for resolution.

## Configuration
No configuration.
