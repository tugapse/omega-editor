# editor-view.spec.ts (`editor/scene/editor-view.spec.ts`)

This file contains unit tests verifying the behavior of view creation, identification, and selection logic for editor views.

## Look here to
- verify the output of `makeView` regarding the `forward` vector.
- test the `isEditorView` function against various input structures.
- confirm that `newerView` correctly selects the more recent view instance.
- check edge cases for `newerView` when inputs are null or undefined.

## Not here
- The implementation details of `makeView` or `isEditorView` (these are tested, not defined here).
- The definition of the view structure itself (see `editor/scene/editor-view.ts` for implementation).

## How it works
### Making and checking views
1. Call `makeView` with position, forward vector, and timestamp to create a view object `v`.
2. Assert that `v.forward` matches the expected calculated vector `[0, 0, -1]`.
3. Assert that `isEditorView(v)` returns true.
4. Assert that non-conforming objects (e.g., `{ position: [0, 0], forward: [0, 0, 1], at: 'x' }`) return false for `isEditorView`.
5. Assert that `null` returns false for `isEditorView`.

### Picking the newer view
1. Call `newerView` with two valid views (`old` and `fresh`) and assert the newer view is returned.
2. Call `newerView` with swapped views and assert the newer view is still returned.
3. Call `newerView` with one undefined input and assert the defined view is returned.
4. Call `newerView` with one invalid object and `null` and assert `null` is returned.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test suite assumes that `makeView` correctly calculates the `forward` vector based on its internal logic.
- The test relies on `isEditorView` strictly checking for the expected structure, as demonstrated by the negative test cases.

## Configuration
No configuration.
