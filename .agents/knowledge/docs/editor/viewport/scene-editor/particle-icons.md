# ParticleIcons (`src/editor/viewport/scene-editor/particle-icons.ts`)

This file provides static utility methods for generating visual representations (icons and outlines) for particle systems within the scene editor view.

## Look here to
- determine if a `SceneEntity` has a `ParticleSystemBehaviour` attached.
- calculate the world-space outlines (`reach`) for a particle system based on its shape.
- generate the geometric outline (`lines`) for a particle shape in its local space.
- understand how the particle system glyph is drawn onto a canvas context.

## Not here
- The definition of `ParticleShape`, `ParticleSystemBehaviour`, or `SceneEntity` (these are imported from `omega-game-engine`).
- The implementation details of `ColliderLines` or `Line` (these are imported from `./collider-lines`).

## How it works
### Checking for Particle System
1. Call `ParticleIcons.has(entity)`: Checks if `entity.getBehaviour(ParticleSystemBehaviour)` returns a truthy value.

### Calculating World-Space Particle System Reach
1. Call `ParticleIcons.reach(entity)`:
    a. Retrieves the `ParticleSystemBehaviour` from the `entity`. If null, returns `[]`.
    b. Gets the entity's `entity.transform.modelMatrix`.
    c. Calls `ParticleIcons.lines(system.shape)` to get local outlines.
    d. Maps over the resulting lines, transforming each point using `vec3.transformMat4` with the model matrix.
    e. Determines the `faint` status based on `!system.active`.

### Generating Local Particle Shape Outline
1. Call `ParticleIcons.lines(shape)`:
    a. Checks `shape.type` against `ParticleShapeType`.
    b. For `Sphere`, `Hemisphere`, `Cone`, `Box`, `Circle`, or `Edge`, it calls helper functions from `ColliderLines` or constructs specific line arrays based on shape parameters (`r`, `flat`, `width`, etc.).
    c. The `Cone` case calculates angles and constructs lines based on `flat` status.

### Drawing Particle Glyph
1. Call `ParticleIcons.drawGlyph(ctx)`:
    a. Sets the canvas fill style to `'#ffb86b'`.
    b. Iterates over a hardcoded list of coordinates and radii.
    c. For each set, it draws an arc using `ctx.arc` and fills it.

## Changing it
### Modifying Particle Shape Geometry
1. Modify the `switch` statement within `ParticleIcons.lines(shape)` to handle a new `ParticleShapeType`.
2. Ensure the new shape logic correctly utilizes `ColliderLines.of` or constructs the required `Line[]` structure.
3. If the new shape requires specific matrix transformations, ensure the logic in `ParticleIcons.reach` correctly applies the entity's model matrix.

### Altering Particle Glyph Appearance
1. Modify the hardcoded array of coordinates and radii within `ParticleIcons.drawGlyph(ctx)`.
2. Change the `ctx.fillStyle` call to alter the color of the glyph.

## Contracts & pitfalls
- `ParticleIcons.reach` assumes `entity.transform.modelMatrix` is a valid `mat4` for transformation.
- The `Cone` calculation relies on `shape.angle` being within a range that results in a meaningful angle calculation (clamped between 0 and 90 degrees).
- The `drawGlyph` method relies on the `CanvasRenderingContext2D` having the necessary drawing capabilities.

## Configuration
No configuration.
