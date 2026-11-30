# Scene stats

## Done (2026-11-29)

The Engine Stats panel has a **Scene** section. `src/editor/scene/scene-stats.ts` walks `scene.objects` once a second, together with the frame averages (`canvas.emitAndResetStats`). It only reads what the renderers already know and changes nothing in the engine. It shows:

- **Entities**: the saved ones, then all of them including those made at run time.
- **Meshes**: active renderers that draw triangles.
- **Triangles**: each mesh's current level of detail times its instances, before culling.
- **Instances**: from the instanced renderers (trees and grass).
- **Lights** and **Terrain chunks**.

## Later (needs engine changes or more work)

- **Visible after culling, and real draw calls**: the render pipeline would have to count what it actually draws each frame, including the shadow passes and per pass (main, shadow atlas, water).
- **GPU memory**: textures (size × format × mips), vertex and index buffers, texture arrays and splat maps. Needs a registry in the engine.
- **Unique materials, shaders and programs**: `Shader.shareProgram` already shares programs and could expose its count.
- **Per-entity cost** in the scene tree (triangles per entity) and a "heaviest entities" list.
- **History graph** of triangles and draw calls next to the frame graph (`FrameStatsService`).
