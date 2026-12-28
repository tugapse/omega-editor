# VolumeIcons (`editor/viewport/scene-editor/volume-icons.ts`)

This file provides static utility methods for rendering and querying the visual representation of `PostProcessVolume` entities within the Scene editor viewport.

## Look here to
- Check if a given `SceneEntity` possesses a `PostProcessVolume` behaviour.
- Determine the world-space bounding box points for a `PostProcessVolume` entity.
- Implement the drawing logic for the volume icon glyph on a canvas context.
- Find the logic that checks for the existence of the `PostProcessVolume` behaviour.

## Not here
- The definition or behavior of `PostProcessVolume` itself (see `omega-game-engine`).
- The implementation details of the bounding box calculation (see `./collider-lines`).
- The definition of `SceneEntity` or its `transform` property.

## How it works
### Checking for Volume Presence
1. Call `VolumeIcons.has(entity)`: Checks if `entity.getBehaviour(PostProcessVolume)` returns a truthy value.

### Calculating Volume Reach
1. Call `VolumeIcons.reach(entity)`:
    a. Retrieves the `PostProcessVolume` behaviour from the entity.
    b. If the volume is null or `volume.isGlobal` is true, returns an empty array.
    c. Otherwise, it uses `ColliderLines.of({ type: 'box', halfExtents: [0.5, 0.5, 0.5] })` to generate lines.
    d. Each line's points are transformed from local space to world space using the entity's `entity.transform.modelMatrix`.
    e. The result includes a `faint` flag, which is true if `volume.active` is false.

### Drawing the Glyph
1. Call `VolumeIcons.drawGlyph(ctx)`:
    a. Sets the fill and stroke style to `'#c9a6ff'` and line width to `1.4`.
    b. Draws four vertical lines representing the corners of the icon using fixed coordinates.
    c. Draws a filled circle at the origin (0, 0) with a radius of 2.3.

## Changing it
### Modifying the Icon Glyph Appearance
1. Update `ctx.fillStyle`, `ctx.strokeStyle`, or `ctx.lineWidth` within `VolumeIcons.drawGlyph`.
2. Adjust the coordinate values used in the `for` loop or the `ctx.arc` call to change the shape or size of the icon.

### Altering World Space Calculation for Volume Reach
1. Modify the `halfExtents` passed to `ColliderLines.of` within `VolumeIcons.reach`.
2. If the transformation logic needs to change, modify how `vec3.transformMat4` is applied to the points.

## Contracts & pitfalls
- `VolumeIcons.reach` assumes the entity has a valid `transform.modelMatrix` when calculating world coordinates.
- `VolumeIcons.has` relies on `entity.getBehaviour(PostProcessVolume)` correctly identifying the presence of the behaviour.
- The drawing logic in `VolumeIcons.drawGlyph` uses hardcoded canvas coordinates and styling values (`'#c9a6ff'`, `1.4`, etc.).

## Configuration
No configuration.
