# ShapeHandles (`src/editor/terrain/relief/layers/shape-handles.ts`)

This file defines the geometric handles, outlines, and interaction logic for various shape types (Blob, Band, Path) within the terrain editor.

## Look here to
- determine the relative coordinates of handles for a given `LayerShape`
- implement the effect of dragging a specific handle (`center`, `radius`, `edge`, etc.) on a shape
- calculate the outline points (`ShapeLine`) for a shape, including noise influence for blobs
- add support for a new shape kind to handle geometry and interaction
- modify how points are inserted into a path when a user double-clicks

## Not here
- The definition of `LayerShape` or `BlobShape` (see `./layer-types`).
- The specific implementation of noise functions (see `./shape-noise`).
- The definition of `ShapeFrame` (though it is used here).

## How it works
### Generating Shape Handles
1. Call `ShapeHandles.of(shape, frame)` to get the handles for a shape.
2. The function switches on `shape.kind`:
    - For `'blob'`, it returns handles for 'center', 'radius', 'edge', and 'aspect', calling `ShapeHandles.fromBlob` for derived handles.
    - For `'band'`, it returns handles for 'full' and 'reach', calling `ShapeHandles.fromEdge`.
    - For `'path'`, it maps over `shape.points` to create 'point' handles.
    - For other kinds, it returns an empty array.

### Applying Drag Interaction
1. Call `ShapeHandles.drag(shape, handle, u, v, frame)` to calculate the shape change.
2. Input coordinates `u` and `v` are first clamped between 0 and 1 using `ShapeHandles.clamp`.
3. The function switches on `shape.kind`:
    - If `'blob'`, it calculates displacement `dx`, `dz` and applies logic based on the `handle` string ('center', 'radius', 'edge', 'aspect') to return a `Partial<LayerShape>`.
    - If `'band'`, it calls `ShapeWeights.edgeFrame` and returns a partial shape update based on whether the `handle` is 'full' or 'reach'.
    - If `'path'`, it finds the index `k` from the handle string and returns a new shape with the specific point updated to `[u, v]`.
    - Otherwise, it returns `{}`.

### Inserting a Path Point
1. Call `ShapeHandles.insertPathPoint(points, u, v)` to add a point to a path.
2. If the path has fewer than two points, the new point `p` is appended.
3. Otherwise, it iterates through segments to find the closest point on any segment using projection (`t`).
4. The closest segment index (`best`) and parameter (`bestT`) are identified.
5. Based on edge cases (insertion at start or end), the new point `p` is inserted into the `points` array at the determined location.

### Generating Shape Outline
1. Call `ShapeHandles.outline(shape, frame, steps)` to generate the outline.
2. The function switches on `shape.kind`:
    - For `'blob'`, it calls the internal `ring` function twice (once for `inner=false` and once for `inner=true`). The `ring` function iterates `steps` times, calculating points based on polar coordinates, incorporating noise via `ShapeNoise.fbm` if `shape.roughness` is present, and determining the final radius `d`.
    - For `'band'`, it calls the internal `line` function twice, using `shape.reach` and `shape.full` as distances, and calling `ShapeHandles.fromEdge` to get points along the edge.
    - For `'path'`, it returns a single `ShapeLine` containing the existing `shape.points` if there are two or more points.

## Changing it
### Adjusting Blob Handle Calculation
1. Modify the `case 'blob':` block within `ShapeHandles.of` to change which handles are returned for a blob shape.
2. If changing the handle logic, ensure that `ShapeHandles.fromBlob` correctly calculates the new relative coordinates for the modified handle type.

### Changing Band Interaction Logic
1. Modify the `if (shape.kind === 'band' ...)` block within `ShapeHandles.drag`.
2. Update the logic that calls `ShapeWeights.edgeFrame` or the subsequent return value to reflect the new desired interaction behavior for 'full' or 'reach' handles.

### Altering Path Point Insertion Behavior
1. Modify the logic inside `ShapeHandles.insertPathPoint` to change how the closest segment is determined or how the point is inserted (e.g., always inserting at the nearest endpoint instead of the segment).
2. Ensure that the clamping logic (`ShapeHandles.clamp`) still respects the desired bounds for the new insertion behavior.

## Contracts & pitfalls
- The `ShapeHandles.fromEdge` method assumes `s.edge` will be one of 'near', 'far', 'left', or 'right' when called from `ShapeHandles.of` for a band shape.
- The `ShapeHandles.drag` method for `'blob'` relies on `Math.max(shape.radius, 1e-6)` to prevent division by zero when calculating aspect ratio.
- `ShapeHandles.outline` for `'blob'` relies on `ShapeNoise.fbm` being available and correctly seeded if `shape.roughness` is set.
- The `ShapeHandles.insertPathPoint` logic for determining the best segment relies on the input `points` array being ordered sequentially along the path.

## Configuration
No configuration.
