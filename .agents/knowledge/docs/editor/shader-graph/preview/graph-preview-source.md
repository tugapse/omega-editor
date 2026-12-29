# Graph Preview Shader Source (`editor/shader-graph/preview/graph-preview-source.ts`)

This file generates the GLSL source code for rendering a shader graph preview, providing a simplified lighting model (sun and sky) for visualization.

## Look here to
- How to modify the vertex shader when the graph contains vertex movement logic.
- Where to find the fixed lighting parameters (sun direction, sky color) used in the preview scene.
- How to change the fragment shader behavior when the graph is set to 'lit' mode.
- What defines the preview's background environment (checkerboard pattern).

## Not here
- The core logic of the compiled graph inputs/outputs: handled by `omega-game-engine`.
- The main application entry point: see [main.md](/main.md).

## How it works
### Generating Vertex Shader
1. `previewVertex(graph?)` is called, accepting an optional `CompiledShaderGraph`.
2. It checks if `graph?.vertex` is present to determine if vertex movement logic is needed.
3. It constructs the GLSL string, conditionally including `graphInputDefines(graph)` and the `graphVertex` function declaration based on the presence of `graph`.
4. If `graph` is provided, it appends `graphVertexSource(graph!)` to include the graph's vertex computation.
5. If no graph is provided, it returns the static `PREVIEW_VERTEX`.

### Generating Fragment Shader
1. `previewFragment(graph)` is called, requiring a `CompiledShaderGraph`.
2. It checks `graph.mode` to determine if the lighting calculation should be 'lit'.
3. It embeds the static `PREVIEW_SCENE` template, which defines uniforms and helper functions for the preview environment.
4. It calls `fillGraphTemplate(graphInputSource(), graph)` to inject the graph's specific input/output logic.
5. In `main`, it initializes `GraphOutput` and calls `graphSurface(i, o)` to execute the graph logic.
6. If `lit` is true, it applies simplified lighting calculations using `PREVIEW_SUN` and `previewLamp`.
7. The final color is calculated, applying tone mapping and clamping.

## Changing it
### Adjusting Vertex Movement Logic
1. Modify the conditional check within `previewVertex` to alter when `graphVertex` is declared.
2. If changing the required inputs for vertex movement, ensure the `graphVertex` signature matches the expected inputs used in the call: `graphVertex(position, normal, tangent, bitangent, a_uv, a_position, a_normal)`.
3. If altering the vertex movement logic, the corresponding graph node implementation must be updated elsewhere.

### Changing Preview Lighting Parameters
1. Modify the `#define` values within the `PREVIEW_SCENE` constant (e.g., `PREVIEW_SUN`, `PREVIEW_SUN_COLOR`).
2. If changing the ambient light behavior, modify the `previewSky(vec3 n)` function inside `PREVIEW_SCENE`.

## Contracts & pitfalls
- The vertex shader assumes the object is at the origin (`mat4 u_worldMatrix = mat4(1.0)`).
- The fragment shader relies on `graphInput(u_cameraPosition)` to provide necessary input data to `graphSurface`.
- The preview lighting calculation assumes a specific relationship between `PREVIEW_SUN` and the object's normal/view direction for specular highlights.
- The fragment shader uses a specific tone mapping formula: `pow(color / (1.0 + color), vec3(1.0 / 2.2)) * 1.25`.

## Configuration
No configuration.
