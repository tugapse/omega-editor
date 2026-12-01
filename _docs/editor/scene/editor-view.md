## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorView Management | [src/editor/scene/editor-view.ts](/src/editor/scene/editor-view.ts) |

This component provides utilities for managing the editor's camera state, specifically tracking where the user is looking within a scene. It defines the `EditorView` interface to structure position, forward direction, and a timestamp (`at`) for persistence. Its primary responsibility is to allow users to save and restore their viewing perspective across sessions.

This module functions as a utility service layer for scene persistence. It interacts with the browser's `localStorage` to read and write view states associated with specific scene IDs. It relies on core engine components like [Scene](/omega-game-engine/Scene.md) and [RendererBehaviour](/omega-game-engine/RendererBehaviour.md) when calculating scene bounds or determining a default frame target.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EditorView` | Interface | Defines the structure for a camera view state, including position, forward vector, and a timestamp string. |
| `isEditorView` | Function | Type guard that validates if a given unknown value conforms to the `EditorView` structure. |
| `makeView` | Function | Constructs a new `EditorView` object from raw position and forward vectors, automatically setting the current ISO-8601 timestamp. |
| `newerView` | Function | Compares two potential view states (`a` and `b`) and returns the one with the most recent timestamp, or null if neither is valid. |
| `readStoredView` | Function | Retrieves a saved `EditorView` from `localStorage` using a provided `sceneId`, returning null if not found or invalid. |
| `storeView` | Function | Saves a given `EditorView` object to `localStorage` under a specific `sceneId`. |
| `sceneBounds` | Function | Calculates the bounding sphere encompassing all rendered objects within a given [Scene](/omega-game-engine/Scene.md), excluding skyboxes. |
| `frameTarget` | Function | Determines the appropriate point to frame the scene on, prioritizing the ground height if a [TerrainBehaviour](/omega-game-engine/TerrainBehaviour.md) is present at the center point. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The module implements logic for serialization/deserialization of view states using `JSON.parse`/`JSON.stringify` against `localStorage`. It uses vector math from `gl-matrix` to normalize direction vectors and calculate bounding spheres based on object renderer bounds.
- **Side Effects:** Reads from and writes to the browser's `localStorage` via `readStoredView` and `storeView`.
- **Error Handling:** `readStoredView` and `storeView` wrap their operations in `try...catch` blocks to gracefully handle potential `localStorage` access errors or JSON parsing failures, defaulting to null or silently failing the write operation.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [omega-game-engine/RendererBehaviour.md](/omega-game-engine/RendererBehaviour.md), [omega-game-engine/Scene.md](/omega-game-engine/Scene.md), [omega-game-engine/SkyboxRenderer.md](/omega-game-engine/SkyboxRenderer.md), [omega-game-engine/TerrainBehaviour.md](/omega-game-engine/TerrainBehaviour.md)