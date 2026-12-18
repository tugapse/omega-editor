# EditorViews (`editor/viewport/camera/editor-views.ts`)

This file manages the structure, persistence, and calculation of camera views within the editor environment, including saving/loading camera positions and determining scene bounds.

## Look here to
- how to save or load the camera position for a specific scene ID
- what the `EditorView` structure requires for a valid camera state
- how to calculate the bounding sphere encompassing all non-skybox objects in a scene
- what the default initial camera target should be for a scene
- how to create a new `EditorView` ensuring the forward vector is normalized

## Not here
- The definition of `RendererBehaviour` or `TerrainBehaviour` logic ([omega-game-engine]).
- The specific implementation of `vec3` operations ([gl-matrix]).
- The full list of scene objects or entities ([omega-game-engine]).

## How it works
### Storing/Retrieving EditorView
1. Call `EditorViews.store(sceneId, view)`: Serializes the `EditorView` object to JSON and saves it to `localStorage` under the key `omega.editorView.[sceneId]`.
2. Call `EditorViews.read(sceneId)`: Retrieves the item from `localStorage` using the key `omega.editorView.[sceneId]`, parses it, and validates it using `EditorViews.isView`.

### Creating a New View
1. Call `EditorViews.create(position, forward, now)`: Takes raw position and forward vectors.
2. The forward vector is normalized using `vec3.normalize`.
3. A new `EditorView` object is constructed, using `now.toISOString()` for the `at` timestamp.

### Determining Newer View
1. Call `EditorViews.newer(a, b)`: Validates both inputs using `EditorViews.isView`.
2. If both are valid, it compares the `at` timestamps lexicographically (`va.at >= vb.at ? va : vb`).
3. If one or both are invalid, it returns the single valid view, or `null` if both are invalid.

### Calculating Scene Bounds
1. Call `EditorViews.sceneBounds(scene)`: Initializes `min` and `max` bounds.
2. Iterates over `scene.objects`, checking if the entity has a `RendererBehaviour` that is not a `SkyboxRenderer`.
3. If a valid renderer is found, it calls `renderer.worldBounds(sphere)` to update the bounding sphere.
4. If any objects contribute bounds (`any` is true), it calculates the final center and radius from the accumulated min/max values.

### Determining Frame Target
1. Call `EditorViews.frameTarget(scene, center)`: Iterates over `scene.objects`.
2. For each entity, it checks for a `TerrainBehaviour`.
3. If terrain is found, it calls `terrain?.heightAt(center[0], center[2])` to find ground level.
4. If a finite ground height is found, it returns a new `vec3` with the height substituted for the Y coordinate.
5. If no terrain provides a height, it returns a clone of the input `center`.

## Changing it
### Modifying View Persistence Storage
1. Change the `STORAGE_PREFIX` constant if the key used in `localStorage` needs to change.
2. Update the logic within `EditorViews.read` or `EditorViews.store` if error handling or serialization needs adjustment.

### Changing View Validation Logic
1. Modify the `triple` helper function inside `EditorViews.isView` to change the criteria for what constitutes a valid 3-element number array.
2. Adjust the check `Math.hypot(...v.forward) > 1e-6` if the minimum required forward vector magnitude changes.

### Changing Default Camera Framing
1. Adjust the `MAX_FRAME_RADIUS` constant if the maximum world size the initial view should cover needs to change.
2. Modify the `FRAME_DIRECTION` array if the default viewing angle should shift.

## Contracts & pitfalls
- `EditorView.at` must be a valid ISO-8601 string for `EditorViews.newer` to function correctly.
- `EditorViews.sceneBounds` relies on `RendererBehaviour.worldBounds` returning a valid sphere structure; if this fails, the result is `null`.
- `EditorViews.frameTarget` assumes that if terrain exists, the ground height is determinable via `heightAt(x, z)`.
- `EditorViews.store` silently fails on `localStorage` errors (`/* not remembered */`), meaning view saving can fail silently.

## Configuration
No configuration.
