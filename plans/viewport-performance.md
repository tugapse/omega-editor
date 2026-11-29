# Viewport performance: terrains filling the view

Status: steps 1–8 done on 2026-11-29 (editor `feature/inspector-window`, engine `feature/terrain-perf`, not committed or released yet). Still to do: measure on a real GPU (Engine Stats → GPU) before and after.

## What was seen

When two terrains fill the viewport, the FPS falls. In Engine Stats the time is under **idle**, not under Frame or Render.

## What it means

- **Render** is CPU time spent sending draw calls. It does not include the time the GPU takes to draw them.
- **Idle** is the time between the end of one frame and the start of the next (`trackBrowserOverhead` in `canvas.ts`).
- When the GPU cannot finish a frame in time, the browser holds back the next `requestAnimationFrame` until the GPU catches up, and that wait counts as idle.

So "idle rises when the terrain fills the screen" points to a GPU that is limited by pixels: fill rate and fragment shader cost. A terrain that is barely visible costs little. A terrain that covers the whole screen runs its fragment shader for every pixel, and for every hidden pixel too.

## Causes found in the code

1. **The terrain shader's `discard` turned early-Z off everywhere.** `terrain.frag` cuts cave mouths with `discard`. When a program contains `discard`, most GPUs drop the early depth test, even if the branch is never taken. Opaque objects are drawn front to back (`frame-data.ts`), which only helps if early-Z works. Without it, ground hidden behind other ground (hills behind hills, a second terrain behind the first) runs the full shader before the depth test throws it away. That shader samples up to 8 layers, does 3 lookups of 3D noise, normal maps and triplanar.
2. **Synchronous `readPixels`.**
   - The gizmo reads the picking pixel whenever the mouse moves with an entity selected.
   - The entity picker reads one in every frame while the left button is held.
   - Each read makes the CPU wait for the GPU to finish everything queued, which costs the whole GPU time of that frame.
3. **No way to lower the viewport's resolution.** The engine has `renderScale` and dynamic resolution, but they are scene settings that are saved with the scene, and the editor never used them.
4. **Stats that did not explain the time.**
   - The editor's own work in each frame was not counted anywhere (`onUpdateFrame`/`onRenderFrame`: grid, gizmos, picking, terrain tools).
   - There was no GPU figure, so idle could not be told apart from GPU time.

What was ruled out, by measurement in headless Chrome:
- Angular change detection from mouse events over the viewport costs about 1 ms of idle.
- The editor's work in each frame costs well under 1 ms.

## Done (steps 1–4)

1. **Engine Stats measures properly.**
   - New row **Editor**: the editor's own work in each frame.
   - New row **GPU**: timer queries (`EXT_disjoint_timer_query_webgl2`), read back a few frames later; `n/a` where the browser has none.
   - If GPU is close to Frame + idle, the GPU is the bottleneck.
   - Files: `components/canvas/gpu-timer.ts`, `canvas.ts`, `engine-stats`.
2. **Engine, `CAVE_CUT` variant.** The cave cut (and its `discard`) is compiled only for chunks that have caves nearby. `TerrainShader.caveShapes` recompiles when a chunk gains or loses caves. Every other chunk gets early-Z back.
3. **Gizmo picking without stalls.** `AsyncPixelReader` (a pixel buffer plus a fence) reads the pixel a frame or two later and never waits.
4. **Settings → Viewport Quality.**
   - Resolution from 50 to 100% and dynamic resolution, applied through the new `RenderPipeline.hostScale` / `hostDynamicResolution` in the engine.
   - These are never saved with the scene.
   - In headless Chrome, 50% took the frame from 146 ms to 57 ms.

## Done (steps 5–8)

5. **A cheaper terrain.frag.**
   - Beyond `TerrainShader.detailDistance` (150 m by default; Settings → Viewport Quality → Detail distance):
     - no normal maps (the smallest mip, one texel, stands in for their average);
     - no triplanar sides;
     - one octave of the rules' noise instead of two.

     All three fade out over the last 30% of the distance, so nothing pops.
   - Layers that cannot reach the height blend are not sampled: their weight is more than twice the blend depth under the strongest layer's. The picture is the same.
   - Not done: **baking the rules into a texture per chunk.** The rules' noise is taken at the world position, so the bake would have to be redone whenever a terrain moves as well as after every brush stroke, and the shader would need a second variant for chunks whose bake is stale. After the steps above, the rules cost one noise lookup and a few smoothsteps per layer, while the texture reads cost far more. Worth doing only if the GPU numbers still show the terrain as the bottleneck with the detail distance short.
6. **Entity picker.**
   - It picks once, on the press. The position comes from the `mousedown` event, so a quick click between two slow frames still counts.
   - The pixel comes back through `AsyncPixelReader`.
   - It draws with each renderer's own index count and type, so terrain chunks (32-bit indices, drawn per level of detail) can be clicked: clicking one selects the terrain.
7. **Engine input outside Angular's zone.**
   - `canvas.ts` initialises the engine inside `runOutsideAngular`. The second initialisation in `editor.ts`, which attached every listener twice, is gone.
   - While there is input over the viewport, the canvas runs change detection after the frame, at most every 50 ms and for 400 ms after the last event. Selections, drags and asynchronous picks still show.
   - Measured: 300 `mousemove` events caused 0 change detections during the burst and 4 to 7 in the following second.
8. **`refreshCaves`** returns at once while nothing changed: a sum over the caves' nodes and the chunks' height and hole versions, with no allocation. Before, it wrote every cave out as JSON in each frame. `sync` skips its search for removed chunks.

## Measuring on a real GPU

With two terrains filling the view, open Engine Stats and compare GPU, Frame and idle:
- Detail distance at 1000 m (everything in full) against 150 m and 50 m.
- Resolution at 100% against 75%.

If GPU time is still most of the frame at 50 m, the next step is the bake from step 5.

## Release

- The engine changes need a release (6.6.0) and the editor needs to ask for `^6.6.0` before CI and production get them.
- Locally the editor uses the engine's `dist` through the symlink. A running `ng serve` keeps the old engine in its cache until it is restarted.
