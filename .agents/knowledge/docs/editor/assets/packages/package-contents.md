# PackageContentsFinder (`src/editor/assets/packages/package-contents.ts`)

This file implements `PackageContentsFinder`, a class responsible for traversing a project's files to determine which assets are included in a package, which assets they depend on, and which assets are excluded or broken.

## Look here to
- Determine if a file belongs to the project itself (isProjects check).
- Implement the core logic to find all required files for a set of chosen assets using `find`.
- Understand how asset references (`AssetRefs`) and script imports are processed during traversal.
- Identify how scripts are pre-loaded and accessed via `projectScripts`.

## Not here
- The definition of what constitutes a project type: defined in the constant `PROJECT_TYPES`.
- The structure of an individual file entry: defined by `FileEntry` in `../explorer/asset-paths`.
- The specific paths for entry scripts or script directories: defined in `src/code-editor/script-paths.ts` ([code-editor/script-paths.md]).

## How it works
### Finding Package Contents
1. The `find` method filters the input `all` files to find those `inside` the chosen assets, excluding project-specific files.
2. It initializes the queue with these initial files and iterates while the `queue` is not empty.
3. In each iteration, a batch of files is processed concurrently using `follow`.
4. `follow` checks if the file is small enough to search; if so, it reads the text (either directly or from pre-loaded project scripts).
5. It extracts references using `AssetRefs.of(text)` and adds the referenced assets to the queue via `add`.
6. If the file is a script, it extracts imports using `PackageScripts.imports` and adds those paths to the queue via `addScript`.
7. If the file is a scene or prefab, it extracts class names using `PackageScripts.classNames` and adds the corresponding script paths to the queue via `addScript`.
8. After the queue is empty, the results are filtered into `files` (owned), `needed` (external), `leftOut` (project-internal), and `broken`.

### Pre-loading Project Scripts
1. The `projectScripts` method is called lazily via the `scripts` promise.
2. It filters all non-missing files that have a defined script path using `PackageScripts.pathOf`.
3. It concurrently reads the text content for all these script files.
4. It returns a structure containing `sources` (path to content map) and `byClass` (class name to path map).

## Changing it
### Modifying the size limit for text searching
1. Change the value of `MAX_TEXT_BYTES` in `src/editor/assets/packages/package-contents.ts`.
2. Verify that `follow` correctly skips files larger than this limit.

### Altering what constitutes a project file
1. Modify the `PROJECT_TYPES` Set in `src/editor/assets/packages/package-contents.ts`.
2. Ensure that `PackageContentsFinder.isProjects` correctly identifies assets that should not be included in the package contents.

## Contracts & pitfalls
- `follow` only searches text if the file size is less than `MAX_TEXT_BYTES` (10MB).
- `find` assumes that if a file is in the queue, it can be processed; failure to resolve dependencies results in the file being added to `broken`.
- The `projectScripts` promise is memoized (`this.scripts ??= ...`), ensuring script reading only happens once per `PackageContentsFinder` instance.
- `AssetCompanions.of` and related calls rely on the structure provided by `AssetCompanions` to correctly identify related files.

## Configuration
No configuration.
