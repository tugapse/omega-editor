# shape-handles.spec.ts (`src/editor/terrain/relief/layers/shape-handles.spec.ts`)

This file contains unit tests verifying the behavior of shape handle manipulation functions for BlobShape, BandShape, and PathShape, and tests the painting mechanism of PaintedMap.

## Look here to
- verify how handles are generated for a BlobShape using `ShapeHandles.of(blob)`
- check the results of dragging a BlobShape's 'center', 'radius', 'edge', or 'aspect' using `ShapeHandles.drag`
- confirm that dragging a BandShape's 'reach' or 'full' respects constraints using `ShapeHandles.drag`
- test the boundary clamping when dragging a PathShape point using `ShapeHandles.drag`
- see how new points are inserted into a PathShape using `ShapeHandles.insertPathPoint`
- check the output of `ShapeHandles.outline` for different shape types
- validate the painting and erasing functionality of `PaintedMap.paint`

## Not here
- The definition of `BlobShape`, `BandShape`, or `PathShape` (defined in `./layer-types`).
- The implementation details of `ShapeHandles` or `PaintedMap` (defined in `./shape-handles` and `./painted-map`).

## How it works
### Testing BlobShape handles
1. Instantiate a `BlobShape` (e.g., `blob`).
2. Call `ShapeHandles.of(blob)` to generate handles.
3. Assert the resulting handle positions and values against expected geometric calculations.

### Testing BlobShape dragging
1. Call `ShapeHandles.drag(blob, handleName, u, v)` to simulate dragging a specific handle.
2. Assert the resulting partial shape updates match expected values (e.g., center coordinates, radius changes, rotation).

### Testing BandShape dragging
1. Call `ShapeHandles.of(band)` to get handles.
2. Call `ShapeHandles.drag(band, handleName, u, v)` to simulate dragging a specific handle.
3. Assert the resulting partial shape updates match expected values, noting constraints like `full` not exceeding `reach`.

### Testing PathShape dragging
1. Instantiate a `PathShape` (e.g., `path`).
2. Call `ShapeHandles.drag(path, pointId, u, v)` to simulate dragging a point.
3. Assert the resulting shape points are clamped within the terrain boundaries.

### Testing PathShape point insertion
1. Define an array of existing path points (`pts`).
2. Call `ShapeHandles.insertPathPoint(pts, u, v)` to insert a new point.
3. Assert the returned array includes the new point at the correct interpolated location.

### Testing Shape Outline
1. Call `ShapeHandles.outline(shape)` for various shapes (`blob`, `band`, or a 'whole' shape).
2. Assert the structure and count of the returned outline elements.

### Testing PaintedMap
1. Create a `Uint8Array` representing the map buffer.
2. Call `PaintedMap.paint(map, size, stroke)` with `erase: false` to test painting.
3. Assert the map buffer values at the center point are set to 255.
4. Call `PaintedMap.paint(map, size, stroke)` with `erase: true` to test erasing.
5. Assert the map buffer value at the center point is reset to 0.

## Changing it
### Modifying BlobShape handle calculation
1. Locate the test case `it('places a blob\'s handles on its axes')`.
2. Adjust the expected values in `expect(...)` calls if the underlying geometry calculation in `ShapeHandles.of` changes.

### Changing drag behavior for BandShape
1. Locate the test case `it('drags a band\'s lines by their distance from its edge, full never past reach')`.
2. Modify the expected constraints or resulting values in `expect(...)` calls to reflect new drag logic in `ShapeHandles.drag`.

### Testing boundary enforcement for PathShape
1. Locate the test case `it('drags a path point and keeps drags inside the terrain')`.
2. Update the input coordinates (`u`, `v`) or the expected output points if the terrain boundary logic changes.

## Contracts & pitfalls
- `ShapeHandles.drag` for PathShape relies on the terrain boundaries being correctly defined for clamping logic.
- `PaintedMap.paint` assumes the input `Uint8Array` is correctly sized for the provided map dimension.
- `ShapeHandles.of` generates handles based on the specific shape properties (`radius`, `edge`, etc.); changes to these properties in `layer-types` will require updating these tests.

## Configuration
No configuration.
