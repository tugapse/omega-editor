## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| GameView | [editor/scene/game-view.ts](/editor/scene/game-view.ts) |

This component defines utilities and types necessary for managing the visual presentation modes within the editor, specifically distinguishing between the editor's tool viewport and the in-game camera view. It provides functions to determine which camera should be active based on the current game state and handles the logic for calculating aspect ratios for rendering.

It serves as a configuration and utility layer within the editor's scene management system. It interacts with the core engine concepts like `Camera` and `SceneEntity`, allowing the editor to switch context between viewing the scene structure and viewing the active game simulation, which is crucial for a cohesive development environment alongside components like [main.md](/main.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ViewMode` | Type | Defines the possible viewing modes: 'scene' or 'game'. |
| `gameViewCamera` | Function | Determines the appropriate camera to use for rendering based on running state, current camera, and editor camera. |
| `makeMainCamera` | Function | Iterates through scene entities and sets a specified `Camera` instance as the main camera for the scene. |
| `GAME_ASPECTS` | Constant | An array defining standard aspect ratios supported by the game view. |
| `GameAspectId` | Type | A type alias representing the ID of a supported aspect ratio. |
| `fitAspect` | Function | Calculates the largest bounding box of a given aspect ratio that fits within specified width and height dimensions. |
| `readGameAspect` | Function | Retrieves the currently saved game aspect ID from local storage, defaulting to 'free'. |
| `storeGameAspect` | Function | Saves a specified `GameAspectId` to local storage. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component implements logic for camera selection based on runtime flags and entity inclusion. It also contains geometric calculations to fit specific aspect ratios into a given viewport size. Aspect ratio persistence is managed via `localStorage`.
- **Side Effects:** Reads from and writes to `localStorage` via `readGameAspect` and `storeGameAspect`.
- **Error Handling:** `readGameAspect` uses a `try...catch` block to handle potential `localStorage` access errors, defaulting to 'free'. `storeGameAspect` uses a `try...catch` block to handle potential write errors, silently ignoring them.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** None
