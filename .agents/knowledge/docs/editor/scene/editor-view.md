# EditorView (`src/editor/scene/editor-view.ts`)

This file manages the state and persistence of the editor's camera viewpoint within a scene, handling serialization to local storage and calculating scene boundaries.

## Look here to
- How do I calculate the bounding sphere for all drawn objects in a scene?
- Where is the default camera direction used for initial scene framing?
- How should I merge two different saved camera views (scene vs. browser)?
- How do I read or save the camera position for a specific scene ID?
- What is the default radius used when framing a scene?

## Not here
- The definition of `Scene` or `RendererBehaviour` is in `omega-game-engine`.
- The specific implementation of `vec3` operations is in `gl-matrix`.

## How it works
### Reading Stored View
1. `readStoredView(sceneId)` attempts to retrieve a JSON string from `localStorage` using the `STORAGE_PREFIX` and `sceneId`.
2. It parses the string and validates the resulting object using `isEditorView`.
3. If parsing or validation fails, it returns `null`.

### Storing View
1. `storeView(sceneId, view)` serializes the provided `EditorView` object into a JSON string.
2. It saves this string to `localStorage` using the `STORAGE_PREFIX` and `sceneId`.
3. Errors during storage are silently ignored.

### Determining Newer View
1. `newerView(a, b)` first validates inputs `a` and `b` using `isEditorView` to get `va` and `vb`.
2. If either is invalid, it returns the other valid view, or `null` if both are invalid.
3. If both are valid, it compares the `at` (ISO-8601 timestamp) property and returns the view with the later time.

### Calculating Scene Bounds
1. `sceneBounds(scene)` initializes a sphere structure and iterates over `scene.objects`.
2. For each object, it checks if it has a `RendererBehaviour` that is not a `SkyboxRenderer`.
3. If the renderer provides world bounds, it updates the overall minimum and maximum extents based on the renderer's bounds.
4. If any object contributes bounds (`any` is true), it calculates the center and radius from the collected min/max values and returns the sphere; otherwise, it returns `null`.

### Framing Target
1. `frameTarget(scene, center)` iterates over `scene.objects`.
2. For each object, it checks if it has a `TerrainBehaviour`.
3. If a terrain is found, it calls `terrain?.heightAt(center[0], center[2])` to get the ground height at the given X/Z coordinates.
4. If a finite ground height is found, it returns a new `vec3` positioned at (X, groundHeight, Z).
5. If no terrain provides a valid height, it returns the input `center` vector.

## Changing it
### Adjusting View Persistence Logic
1. Modify `readStoredView` if the storage key format needs to change (e.g., changing `STORAGE_PREFIX`).
2. Update `storeView` if serialization requirements change.
3. If validation rules change, update the logic inside `isEditorView`.

### Changing Initial Scene Framing
1. Modify `FRAME_DIRECTION` to change the default viewing angle when a scene is opened without a saved view.
2. Adjust `MAX_FRAME_RADIUS` if the default view needs to cover a larger or smaller area.

## Contracts & pitfalls
- `EditorView.at` must be a valid ISO-8601 string for `newerView` comparison to work correctly.
- `sceneBounds` relies on `RendererBehaviour.worldBounds()` returning finite values for accurate calculation.
- `frameTarget` assumes that if a `TerrainBehaviour` exists, `heightAt` will return a number or `undefined`.
- The storage mechanism relies on `localStorage` being available and accessible for the current browser environment.

## Configuration
No configuration.
