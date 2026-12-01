## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **PrefabLinkService** | [src/editor/components/asset-explorer/prefab-link.service.ts](/src/editor/components/asset-explorer/prefab-link.service.ts) |

This service manages the critical relationship between instances of prefabs within a scene and the original prefab asset itself. Its primary responsibility is to ensure data consistency, allowing users to view, modify, and synchronize changes made to an instance back into its source prefab, or revert the instance to match the source.

This component functions as a core service layer within the editor architecture. It orchestrates interactions between the asset management system via [AssetService](/src/app/api/services/asset.service.md), the scene state via [EditorStateService](/src/editor/services/editor-state.service.md), and the scene structure via [SceneTreeService](/src/editor/services/scene-tree.service.md). It is responsible for complex lifecycle operations like scene loading, saving, and asset synchronization.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `read(uri: string)` | Method | Reads a prefab asset identified by a URI (`asset://<id>`). Returns `PrefabData` if successful and it is a prefab, otherwise `null`. |
| `refreshScene(scene: Scene)` | Method | Rebuilds all prefab instances within a given scene whose source prefab has changed, returning the count of rebuilt instances. |
| `storeOverrides(scene: Scene)` | Method | Iterates over all prefab instances in a scene and stores their current overrides against the prefab data before the scene is saved. |
| `overrideCount(root: SceneEntity)` | Method | Calculates the number of overrides an instance has relative to its prefab, excluding transform changes. Returns `null` if the prefab cannot be read. |
| `revert(root: SceneEntity)` | Method | Reverts an instance's local changes by applying the prefab's state, keeping the instance's root transform. Returns the resulting `SceneEntity`. |
| `applyToPrefab(root: SceneEntity)` | Method | Writes the instance's local changes into the source prefab asset and then updates all other instances of that prefab within the current scene to match the new prefab state. |
| `unlink(root: SceneEntity)` | Method | Removes the link between a `SceneEntity` and its prefab, clearing all associated prefab metadata on the entity. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service utilizes caching (`Map`) during `storeOverrides` to efficiently fetch prefab data for multiple instances referencing the same prefab. Synchronization logic in `applyToPrefab` involves reading the current prefab state, generating a new prefab state from the instance, updating the asset via `AssetService`, and then iteratively refreshing all related instances in the scene.
- **Side Effects:** Interacts with the network via `AssetService` for reading and updating asset content. Mutates external state by emitting events on `editor.onSceneUpdated` and `sceneTree.onEntitySelected` after changes.
- **Error Handling:** The `read` method uses a `try...catch` block to gracefully handle failures during asset content retrieval or JSON parsing, returning `null` upon failure.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`
- **Internal:** [AssetService](/src/app/api/services/asset.service.md), [EditorService](/src/editor/services/editor.service.md), [EditorStateService](/src/editor/services/editor-state.service.md), [SceneTreeService](/src/editor/services/scene-tree.service.md), [omega-game-engine](/omega-game-engine.md)