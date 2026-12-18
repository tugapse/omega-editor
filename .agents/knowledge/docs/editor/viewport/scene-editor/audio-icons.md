# AudioIcons (`src/editor/viewport/scene-editor/audio-icons.ts`)

This file provides static methods for rendering visual representations (icons and reach indicators) of audio emitters and listeners within the Scene view editor.

## Look here to
- determine if a SceneEntity possesses audio emitter or listener behaviors using `AudioIcons.has`.
- implement custom drawing logic for the loudspeaker or ear glyphs using `AudioIcons.drawGlyph`.
- calculate the world-space reach indicators (spheres and cones) for an entity using `AudioIcons.reach`.
- understand how the `ReachLine` structure is constructed for visualization.

## Not here
- The definition or logic of `AudioEmitterBehaviour` or `AudioListenerBehaviour` themselves.
- The implementation of `SceneEntity` or its `transform` properties.
- The specific geometry calculations for the rings, which are handled by the private `AudioIcons.ring` method.

## How it works
### Determining Audio Presence
1. Call `AudioIcons.has(entity)`: Iterates over `entity.behaviours` and checks if any instance is an `AudioEmitterBehaviour` or `AudioListenerBehaviour`.

### Drawing Glyphs
1. Call `AudioIcons.drawGlyph(ctx, entity)`: Checks if the entity lacks an `AudioEmitterBehaviour`.
2. If no emitter exists, it draws the listener glyph (ear shape) using specific `ctx.beginPath()` and `ctx.stroke()` calls.
3. If an emitter exists, it draws the emitter glyph (loudspeaker shape) using `ctx.fill()` and draws two concentric circles using `ctx.arc()` and `ctx.stroke()`.

### Calculating World Reach
1. Call `AudioIcons.reach(entity)`: Retrieves the entity's world position (`at`) and orientation axes (`right`, `up`, `forward`) from `entity.transform`.
2. Iterates over all `AudioEmitterBehaviour` instances on the entity.
3. If `emitter.spatial > 0`, it generates sphere reach lines:
    a. If `emitter.rolloff` is not "none", it generates lines for `emitter.minDistance` and `emitter.maxDistance`.
    b. For each distance, it generates three sets of rings corresponding to world axes combinations, calling `AudioIcons.ring`.
4. If `emitter.cone` is set, it calculates cone reach lines:
    a. Determines the cone length based on `emitter.maxDistance` and `emitter.minDistance`.
    b. For both `emitter.coneInner` and `emitter.coneOuter`, it calculates the cone's center point and mouth circle using `AudioIcons.ring`.
    c. It adds the mouth circle and sampled points along the cone edge to the results.

## Changing it
### Adjusting Icon Appearance
1. Modify the hardcoded color (`"#8fd3ff"`) within `AudioIcons.drawGlyph`.
2. Adjust the drawing primitives (e.g., Bezier curve coordinates or arc parameters) within `AudioIcons.drawGlyph` to change the shape of the glyphs.

### Modifying Reach Visualization
1. To change how sphere reach is calculated, modify the logic within `AudioIcons.reach` that iterates over `emitter.rolloff` or the `world` array structure.
2. To change cone behavior, modify the calculation of `length` or the use of `emitter.coneInner`/`emitter.coneOuter` within `AudioIcons.reach`.
3. To change the density of the drawn rings, modify the loop limit (currently 48) in `AudioIcons.ring`.

## Contracts & pitfalls
- `AudioIcons.reach` relies on `entity.transform` providing valid `worldPosition`, `forward`, and `right`/`up` vectors derived from `gl-matrix` operations.
- The `AudioIcons.ring` method assumes the input axes `a` and `b` are orthogonal unit vectors for correct circular projection.
- `AudioIcons.reach` skips emitters where `emitter.spatial <= 0`.
- The cone calculation uses `Math.min(360, angle) * Math.PI / 360` which clamps angles to 360 degrees before conversion.

## Configuration
No configuration.
