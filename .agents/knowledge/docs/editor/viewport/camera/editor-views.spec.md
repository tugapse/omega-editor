# editor-views.spec.ts (editor/viewport/camera/editor-views.spec.ts)

This file contains unit tests for the `EditorViews` functionality, verifying view creation, validation, and the logic for selecting the most recent view.

## Look here to
- verify the expected `forward` vector when creating a new view using `EditorViews.create`
- test the validity checks implemented by `EditorViews.isView` for various inputs
- confirm that `EditorViews.newer` correctly selects the view with the later timestamp
- check how `EditorViews.newer` handles null or undefined inputs

## Not here
- The actual implementation of view creation or validation logic (see `editor/viewport/camera/editor-views.ts`).
- The definition of the `EditorViews` class or its methods.

## How it works
### Testing view creation and validation
1. Call `EditorViews.create` with position, forward vector, and a date to generate a view object `v`.
2. Assert that `v.forward` matches the expected calculated vector.
3. Assert that `EditorViews.isView(v)` returns true.
4. Assert that `EditorViews.isView` returns false for objects missing required fields or having invalid structures.

### Testing view selection logic
1. Create two view instances, `old` and `fresh`, using `EditorViews.create` with distinct timestamps.
2. Call `EditorViews.newer(old, fresh)` and assert the result is `fresh`.
3. Call `EditorViews.newer(fresh, old)` and assert the result is `fresh`.
4. Call `EditorViews.newer` with `undefined` and a valid view, asserting the valid view is returned.
5. Call `EditorViews.newer` with an invalid object and `null`, asserting `null` is returned.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test suite assumes that `EditorViews.create` correctly calculates the `forward` vector based on the provided inputs.
- The test relies on the specific behavior of `EditorViews.isView` rejecting objects that do not conform precisely to the expected structure.

## Configuration
No configuration.
