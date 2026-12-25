# Graph Preview Shaders (`src/editor/shader-graph/preview/graph-preview-source.ts`)

This file provides the GLSL source code for rendering a compiled shader graph preview, including specific lighting and scene definitions for visualization purposes.

## Look here to
- How to enable or disable vertex movement based on the compiled graph.
- Where to find the default lighting setup (sun and sky) used in the preview fragment shader.
- How to modify the vertex shader when the graph contains vertex manipulation logic.
- Where to inject custom lighting calculations into the preview fragment shader.

## Not here
- The definition of `CompiledShaderGraph` or its structure (it is imported from `omega-game-engine`).
- The logic for compiling the graph into shader sources (handled by `fillGraphTemplate`).
- The main application entry point or overall pipeline flow ([main.md](/main.md)).

## How it works
### Generating Preview Vertex Shader
1. `previewVertex` is called, accepting an optional `CompiledShaderGraph`.
2. It checks if `graph?.vertex` exists (`moves` flag).
3. If `moves` is true, it includes `uniform float u_time;` and `vec3 graphVertexOffset(...)` in the shader code.
4. The function returns the complete GLSL string, conditionally including the vertex offset logic and calling `graphVertexSource(graph!)` if movement is enabled.
5. `PREVIEW_VERTEX` is initialized by calling `previewVertex(null)` to get the static version.

### Generating Preview Fragment Shader
1. `previewFragment` is called, requiring a `CompiledShaderGraph`.
2. It determines if the graph is 'lit' based on `graph.mode`.
3. It constructs the shader by concatenating `PREVIEW_SCENE` (the static scene definitions), the result of `fillGraphTemplate(graphInputSource(), graph)`, and the main `void main()` body.
4. In `main()`, it calls `graphSurface(i, o)` to compute outputs, then applies lighting logic conditionally based on the `lit` flag, using constants defined in `PREVIEW_SCENE`.
5. The final color is outputted after tone mapping (`pow(color / (1.0 + color), vec3(1.0 / 2.2))`).

## Changing it
### Modifying Vertex Movement Logic
1. Adjust the condition in `previewVertex` to change when `graphVertexOffset` is included.
2. If changing the logic, ensure the input `CompiledShaderGraph` structure supports the new condition.
3. Update `PREVIEW_VERTEX` initialization if the default behavior needs to change.

### Altering Preview Lighting Constants
1. Modify the constants defined within the `PREVIEW_SCENE` string (e.g., `PREVIEW_SUN`, `PREVIEW_LAMP`).
2. If changing the lighting, ensure the corresponding logic in the `lit` block within `previewFragment` correctly uses the new constants.

## Contracts & pitfalls
- The vertex shader relies on the presence of `graphVertexOffset` if `graph?.vertex` is truthy; otherwise, the offset logic is omitted entirely.
- The fragment shader assumes the `graphSurface` call populates necessary outputs (`o.baseColor`, `o.emissive`, etc.) before lighting calculations proceed.
- The final color output applies a specific tone mapping (`pow(color / (1.0 + color), vec3(1.0 / 2.2)) * 1.25`) which must be respected for visual consistency.
- The `PREVIEW_SCENE` string contains hardcoded definitions for the sun, sky, and lamp that define the preview's visual environment.

## Configuration
No configuration.
