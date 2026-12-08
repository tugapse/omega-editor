## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorView | [editor/scene/editor-view.ts](/editor/scene/editor-view.ts) |

This component defines the structure and utility functions for managing the editor's camera viewpoint within a scene. It provides mechanisms to serialize, deserialize, and compare different camera positions, ensuring that the user can return to their last known viewing angle when reopening a scene.

This file acts as a utility layer for scene persistence and spatial querying within the editor environment. It interfaces with the core engine components, specifically `Scene`, to calculate bounding volumes and determine appropriate framing targets, which supports the functionality of the main editor view controller.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EditorView` | Interface | Defines the structure for a camera view, including position, forward direction, and a timestamp string. |
| `isEditorView` | Function | Type guard to check if a given value conforms to the `EditorView` structure. |
| `makeView` | Function | Constructs a new `EditorView` object from raw position and forward direction arrays, normalizing the forward vector. |
| `newerView` | Function | Compares two potential `EditorView` instances and returns the one with the most recent timestamp, or the first valid one if only one is present. |
| `readStoredView` | Function | Retrieves a previously saved `EditorView` for a specific scene ID from `localStorage`. |
| `storeView` | Function | Saves the current `EditorView` for a specific scene ID to `localStorage`. |
| `sceneBounds` | Function | Calculates the smallest bounding sphere that encompasses all non-skybox objects within a given `Scene`. |
| `frameTarget` | Function | Determines the optimal target point for a camera view within a scene, prioritizing terrain ground height if available. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component implements logic for serialization/deserialization of view states using `localStorage`. It uses vector math from `gl-matrix` to normalize directions and calculates scene bounds by iterating over all objects and checking their renderer bounds. `frameTarget` checks for terrain height data to adjust the target vertically.
- **Side Effects:** Reads from and writes to the browser's `localStorage` via `readStoredView` and `storeView`. It also relies on methods provided by `Scene` objects (e.g., `scene.objects`, `entity.getBehaviour`).
- **Error Handling:** `readStoredView` uses a `try...catch` block to handle JSON parsing errors from `localStorage`. `storeView` uses a `try...catch` block to suppress errors during `localStorage.setItem`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [omega-game-engine/Scene](/omega-game-engine/Scene.md), [omega-game-engine/RendererBehaviour](/omega-game-engine/RendererBehaviour.md), [omega-game-engine/SkyboxRenderer](/omega-game-engine/SkyboxRenderer.md), [omega-game-engine/TerrainBehaviour](/omega-game-engine/TerrainBehaviour.md)
