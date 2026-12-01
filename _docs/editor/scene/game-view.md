## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **GameView** | [src/editor/scene/game-view.ts](/src/editor/scene/game-view.ts) |

This component manages the various modes and configurations related to how the game world is visualized, specifically handling the distinction between the editor's viewport and the in-game camera perspective. It provides utilities for determining the active camera, setting the primary camera for the scene, and managing screen aspect ratios for rendering.

Architecturally, this file serves as a configuration and utility layer within the scene management system. It interacts with core engine concepts like `Camera` and `SceneEntity` imported from `omega-game-engine`, providing specific logic for view switching and display geometry calculation, which is crucial for the rendering pipeline managed by the editor.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ViewMode` | Type | Defines the possible modes for the viewport: 'scene' or 'game'. |
| `gameViewCamera` | Function | Determines the appropriate camera to use for the game view based on running state, active entities, and provided cameras. |
| `makeMainCamera` | Function | Iterates through a list of scene entities and explicitly sets one `Camera` instance as the scene's main camera. |
| `GAME_ASPECTS` | Constant | An array defining predefined screen aspect ratios available for configuration. |
| `GameAspectId` | Type | A type alias representing the string IDs from `GAME_ASPECTS`. |
| `fitAspect` | Function | Calculates the dimensions (width and height) of the largest rectangle matching a given aspect ratio that fits within specified bounds. |
| `readGameAspect` | Function | Reads the saved game aspect ID from `localStorage`, defaulting to 'free' if not found or invalid. |
| `storeGameAspect` | Function | Saves a specific `GameAspectId` to `localStorage`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** `gameViewCamera` implements conditional logic to prioritize an active, non-editor camera if the game is running. `fitAspect` uses ratio comparisons to determine whether the limiting factor for the bounding box is the width or the height. `readGameAspect` and `storeGameAspect` manage persistence using browser `localStorage`.
- **Side Effects:** Reads from and writes to the global `localStorage` object via `readGameAspect` and `storeGameAspect`.
- **Error Handling:** `readGameAspect` uses a `try...catch` block to safely handle potential `localStorage` access errors, falling back to 'free'. `storeGameAspect` uses a `try...catch` block to silently ignore errors, specifically noting the possibility of running in a private window context.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** None