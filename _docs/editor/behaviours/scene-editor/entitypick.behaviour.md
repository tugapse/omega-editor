## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EntityPicker | [src/editor/behaviours/scene-editor/entitypick.behaviour.ts](/src/editor/behaviours/scene-editor/entitypick.behaviour.ts) |

This component is responsible for implementing entity picking functionality within the scene editor. Its primary responsibility is to determine which `SceneEntity` lies directly under the mouse cursor when a click event occurs. It achieves this by rendering the entire scene into a texture, where each entity is colored according to its unique index. This rendered texture is then read back asynchronously using `AsyncPixelReader` to retrieve the index of the entity at the mouse coordinates.

The `EntityPicker` acts as a specialized `RendererBehaviour` within the scene editor architecture. It interfaces heavily with the [SceneTreeService](/editor/services/scene-tree.service.md) to manage selection state and interacts with rendering primitives like [Texture](/omega-game-engine/texture.md) and [Shader](/omega-game-engine/shader.md) to perform the picking pass. It integrates mouse input handling via its `onMouseDown` method.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| EntityPicker | Class | Extends `RendererBehaviour`. Manages the picking process, rendering the scene to a texture, and reading pixel data to identify the selected entity. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The picking process is initiated by `renderAndGetSelected`, which draws all objects in the scene (`obs`) into a dedicated `renderTexture`. During this draw pass, each object is rendered with a unique ID encoded into its color via the shader. The `AsyncPixelReader` then polls this texture to retrieve the color at the mouse position. The `applyPick` method interprets this color (the entity ID) and updates the selection state via the [SceneTreeService](/editor/services/scene-tree.service.md). The `draw` method orchestrates the polling and checks for user interaction (like gizmo claims or icon overlays) to finalize the selection.
- **Side Effects:** Mutates external state by:
    - Subscribing to and potentially emitting events on the [SceneTreeService](/editor/services/scene-tree.service.md).
    - Attaching and removing event listeners (`mousedown`) to the canvas element.
    - Creating and destroying rendering resources (`Texture`, `AsyncPixelReader`).
- **Error Handling:** The component checks for the existence of `this.shader?._shaderProgram` before rendering. It uses `this.reader?.poll()` to handle asynchronous reading, returning false if the reader is busy. It also checks `this.boundingBehaviour?.mouseClaimed` to drop stale pick attempts.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`
- **Internal:**
    - [SceneTreeService](/editor/services/scene-tree.service.md)
    - [RendererBehaviour](/omega-game-engine/renderer-behaviour.md)
    - [Texture](/omega-game-engine/texture.md)
    - [Shader](/omega-game-engine/shader.md)
    - [ColorMaterial](/omega-game-engine/color-material.md)
    - [ShaderSources](/omega-game-engine/shader-sources.md)
    - [MeshData](/omega-game-engine/mesh-data.md)
    - [Mouse](/omega-game-engine/mouse.md)
    - [Scene](/omega-game-engine/scene.md)
    - [Keybord](/omega-game-engine/keyboard.md)
    - [ShaderUniformsEnum](/omega-game-engine/shader-uniforms-enum.md)
    - [CanvasViewport](/omega-game-engine/canvas-viewport.md)
    - [Transform](/omega-game-engine/transform.md)
    - [SceneEntity](/omega-game-engine/scene-entity.md)
    - [prefabInstanceRoot](/omega-game-engine/prefab-instance-root.ts)
    - [AsyncPixelReader](/src/editor/behaviours/scene-editor/async-pixel-reader.ts)
    - [GizmosBoxBehaviour](/src/editor/behaviours/scene-editor/gizmos-behaviour.ts)