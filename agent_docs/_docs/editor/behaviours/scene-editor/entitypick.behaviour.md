## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EntityPicker | [src/editor/behaviours/scene-editor/entitypick.behaviour.ts](/src/editor/behaviours/scene-editor/entitypick.behaviour.ts) |

This component implements entity picking functionality, allowing the user to select a specific `SceneEntity` under the mouse cursor within the rendered scene. It achieves this by rendering the entire scene once, assigning a unique index (ID) to each entity, and then reading back the color value of the pixel under the mouse using an asynchronous pixel reader (`AsyncPixelReader`).

The `EntityPicker` acts as a specialized `RendererBehaviour` within the scene editing context. It integrates rendering passes, input event handling (`onMouseDown`), and scene traversal logic to translate screen coordinates into a specific entity ID, which is then communicated via the `SceneTreeService` to update the selection state.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EntityPicker` | Class | Extends `RendererBehaviour`. Manages the picking process, rendering the scene to a texture, and reading pixel data to determine the selected entity. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component listens for mouse down events to record the click position (`press`). In the `draw()` loop, it checks for a pending click and calls `renderAndGetSelected()`. This method iterates over all objects in the scene, rendering each one using a custom shader that colors the geometry based on its entity index (`u_entity_id`). After rendering, it requests the pixel color at the mouse coordinates via `AsyncPixelReader`. The `applyPick()` method processes the returned ID, updating the internal selection state and notifying the `SceneTreeService`.
- **Side Effects:** Interacts with the DOM by adding/removing a `mousedown` event listener to the canvas. It mutates the internal state (`selectedEntityId`, `press`, `pickedFrom`). It communicates selection changes externally via `this.sceneTreeService.onEntitySelected.emit()`.
- **Error Handling:** It checks if the shader program is initialized (`!this.shader?._shaderProgram`) before rendering. It handles the case where `this.pickedFrom` is null or empty. It drops the pending click (`this.press = null`) if the gizmo claims the mouse or if the click is too old (over 500ms).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `performance` (for timing).
- **Internal:** [SceneTreeService](/src/editor/services/scene-tree.service.md), [RendererBehaviour](/omega-game-engine/renderer-behaviour.md), [Texture](/omega-game-engine/texture.md), [Shader](/omega-game-engine/shader.md), [ColorMaterial](/omega-game-engine/color-material.md), [ShaderSources](/omega-game-engine/shader-sources.md), [MeshData](/omega-game-engine/mesh-data.md), [Mouse](/omega-game-engine/mouse.md), [Scene](/omega-game-engine/scene.md), [Keybord](/omega-game-engine/keyboard.md), [ShaderUniformsEnum](/omega-game-engine/shader-uniforms-enum.md), [CanvasViewport](/omega-game-engine/canvas-viewport.md), [Transform](/omega-game-engine/transform.md), [SceneEntity](/omega-game-engine/scene-entity.md), [AsyncPixelReader](/src/editor/behaviours/scene-editor/async-pixel-reader.ts), [GizmosBoxBehaviour](/src/editor/behaviours/scene-editor/gizmos-behaviour.ts).