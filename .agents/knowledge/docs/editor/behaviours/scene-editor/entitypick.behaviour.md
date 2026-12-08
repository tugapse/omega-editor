## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EntityPicker | [editor/behaviours/scene-editor/entitypick.behaviour.ts](/editor/behaviours/scene-editor/entitypick.behaviour.ts) |

This component is responsible for implementing entity picking functionality within the scene editor. Its primary responsibility is to determine which `SceneEntity` lies directly under the mouse cursor when a click event occurs. It achieves this by rendering the entire scene to a texture, encoding each entity's index into the color of its rendered pixels, and then reading back the specific pixel color at the mouse coordinates using an asynchronous pixel reader.

The `EntityPicker` acts as a specialized `RendererBehaviour`, integrating selection logic into the rendering pipeline. It relies on the `SceneTreeService` to manage the current selection state and uses `AsyncPixelReader` to non-blockingly retrieve the pixel data after the rendering pass. It fits into the scene editor's interaction layer, bridging visual input (mouse clicks) with the application's entity management system.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EntityPicker` | Class | Extends `RendererBehaviour`. Manages the picking process, rendering the scene to a texture, and handling mouse input to select entities. |
| `renderAndGetSelected(x: number, y: number): boolean` | Method | Initiates the picking pass by rendering the scene to the internal texture and requests the pixel data at the given coordinates. Returns `true` if the pass was successfully initiated. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component maintains a rendering loop where, upon a mouse down event, it triggers a rendering pass (`renderAndGetSelected`). During this pass, it iterates over all scene objects, rendering them using a custom shader that encodes the entity's index into the fragment color. The `AsyncPixelReader` then polls this texture to retrieve the encoded index at the mouse position. The `applyPick` method decodes this index to determine the selected entity, applying logic to handle gizmo claims and entity hierarchy traversal.
- **Side Effects:** Interacts with the filesystem (indirectly via rendering context), reads/writes to the GPU texture memory, and listens to global input events (`mousedown`). It mutates the internal state (`selectedEntityId`, `press`).
- **Error Handling:** It checks for the existence of `this.shader?._shaderProgram` before rendering. It handles the case where the bounding behaviour claims the mouse (`this.boundingBehaviour?.mouseClaimed`) to prevent spurious picks.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`
- **Internal:** [editor/services/scene-tree.service.ts](/editor/services/scene-tree.service.ts)
