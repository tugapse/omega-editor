# ProbeIcons (`editor/viewport/scene-editor/probe-icons.ts`)

This class provides static utility methods for rendering and querying visual representations (icons) related to `ReflectionProbe` entities within the Scene view.

## Look here to
- Check if a given `SceneEntity` possesses a `ReflectionProbe` behaviour.
- Determine the world-space bounding box points for a `ReflectionProbe` entity.
- Implement the visual drawing logic for the reflection probe icon glyph.

## Not here
- The definition or behavior of `ReflectionProbe` itself: defined in `omega-game-engine`.
- The geometry calculation for the box lines: handled by `ColliderLines` in `./collider-lines`.
- The transformation matrix logic: relies on `SceneEntity.transform.modelMatrix`.

## How it works
### Checking for Probe Existence
1. Call `ProbeIcons.has(entity)`: Checks if `entity.getBehaviour(ReflectionProbe)` returns a truthy value.

### Calculating Probe Reach (Bounding Box)
1. Call `ProbeIcons.reach(entity)`: Retrieves the `ReflectionProbe` behaviour from the `entity`.
2. If the probe is missing, an empty array is returned.
3. If present, it uses `ColliderLines.of({ type: 'box', halfExtents: [0.5, 0.5, 0.5] })` to generate box lines.
4. Each line is transformed from local space to world space using `vec3.transformMat4(vec3.create(), p, matrix)`, where `matrix` is `entity.transform.modelMatrix`.
5. The `faint` status is determined by `!probe.active`.

### Drawing the Glyph Icon
1. Call `ProbeIcons.drawGlyph(ctx)`: Sets drawing styles (`ctx.fillStyle = ctx.strokeStyle = '#8fd3ff'`, `ctx.lineWidth = 1.4`).
2. Draws the main circular shape using `ctx.arc(0, 0, 5.5, 0, Math.PI * 2)` and `ctx.stroke()`.
3. Draws the ground/shine effect using `ctx.arc(0, 0, 5.5, 0.15, Math.PI - 0.15)` and `ctx.fill()`.
4. Draws a secondary filled circle at `(-2, -2.4)` using `ctx.arc(-2, -2.4, 1.3, 0, Math.PI * 2)` and `ctx.fill()`.

## Changing it
### Modifying the Probe Icon Appearance
1. Modify `ProbeIcons.drawGlyph(ctx)`: Adjust coordinates, radii, or colors used in `ctx.arc` calls.
2. Ensure the drawing context (`ctx`) passed to `drawGlyph` is correctly configured for the Scene view rendering pipeline.

### Changing the Bounding Box Definition
1. Modify `ProbeIcons.reach(entity)`: Change the `halfExtents` array passed to `ColliderLines.of` to alter the size of the reflected box.
2. Verify that the `ReflectionProbe` behaviour is correctly retrieved via `entity.getBehaviour(ReflectionProbe)`.

## Contracts & pitfalls
- The `reach` method assumes that `entity.transform.modelMatrix` correctly represents the entity's world transformation.
- The `reach` method relies on `ColliderLines` to correctly interpret the box definition (`type: 'box', halfExtents: [0.5, 0.5, 0.5]`).
- The `drawGlyph` method hardcodes specific colors (`#8fd3ff`) and dimensions; changing these requires updating the drawing logic directly.

## Configuration
No configuration.
