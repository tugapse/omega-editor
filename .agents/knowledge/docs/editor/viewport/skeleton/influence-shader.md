# Influence Shader (`src/editor/viewport/skeleton/influence-shader.ts`)

This file defines the GLSL shaders (`INFLUENCE_VS` and `INFLUENCE_FS`) used to render a skinned mesh, coloring the mesh based on how much influence each vertex has from its own bones versus carried bones.

## Look here to
- How to change the color mapping logic in `INFLUENCE_FS`?
- Where is the vertex shader logic for calculating bone influence?
- How to modify the bone matrix fetching mechanism in `jointMatrix`?
- What are the input uniforms required for rendering the influenced mesh?

## Not here
- The main application entry point or overall system initialization: See [main.md](/main.md).

## How it works
### Vertex Shader Flow (INFLUENCE_VS)
1. The vertex shader iterates through the 4 bone influences (`for (int i = 0; i < 4; i++)`).
2. For each influence, it calculates the joint matrix using `jointMatrix(joint)`, which fetches the matrix from `u_jointTexture` based on the joint index.
3. The total skin matrix (`skin`) is accumulated by weighting the joint matrices by `a_weights[i]`.
4. The vertex's own influence (`v_own`) is accumulated if the joint index matches `u_own`.
5. The vertex's carried influence (`v_carried`) is accumulated if the joint is less than 256 and the corresponding bit in `u_carried` is set.
6. The final position is calculated by transforming the input position using `u_viewProjection * (u_world * (skin * vec4(a_position, 1.0)))`.

### Fragment Shader Flow (INFLUENCE_FS)
1. The fragment shader receives `v_own` and `v_carried` from the vertex shader.
2. If both influences are below 0.01, the fragment is discarded (`discard`).
3. The `own` factor is calculated using `smoothstep(0.0, 0.08, v_own)`.
4. The final `color` is determined by mixing a base carried color with a heat-mapped color based on `v_own`, weighted by the `own` factor.

## Changing it
### Modifying the Color Heat Map
1. Adjust the `heat(float w)` function in `INFLUENCE_FS` to change the color gradient logic.
2. Update the `mix` function in `main` of `INFLUENCE_FS` if the base carried color or its scaling needs modification.

### Changing Bone Influence Calculation
1. Modify the loop structure in `INFLUENCE_VS` if the number of influences to process changes from 4.
2. Adjust the logic inside the loop in `INFLUENCE_VS` to change how `v_own` or `v_carried` are accumulated.

## Contracts & pitfalls
- The vertex shader assumes `u_jointTexture` contains joint matrices packed into its texels (rows 0, 1, 2, 3 for a single joint).
- The vertex shader relies on `u_carried` being correctly populated with bitmasks for joint presence checks (bits 0-31).
- The fragment shader discards fragments where both `v_own` and `v_carried` are near zero.
- The color mapping in `INFLUENCE_FS` uses specific hardcoded values for the carried color (`vec3(0.62, 0.45, 1.0)`) and the heat function thresholds.

## Configuration
No configuration.
