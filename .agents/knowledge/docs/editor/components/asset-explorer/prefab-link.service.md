## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| PrefabLinkService | [editor/components/asset-explorer/prefab-link.service.ts](/editor/components/asset-explorer/prefab-link.service.ts) |

This service manages the critical link between instances of prefabs within a scene and the original prefab asset itself. Its primary responsibility is to maintain data synchronization, allowing users to view, modify, and manage overrides applied to prefab instances while ensuring the source prefab asset is updated correctly when changes are applied.

This component acts as a central service layer within the editor architecture. It interacts heavily with the core engine state via `omega-game-engine` types, utilizing `AssetService` ([app/api/services/asset.service.md]) to read and write asset content, and coordinating scene updates through `EditorService` and `SceneTreeService` ([editor/components/asset-explorer/prefab-link.service.ts]).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `read(uri: string): Promise<PrefabData | null>` | Function | Reads a prefab asset identified by its URI. Returns `PrefabData` if successful and if the content is recognized as a prefab, otherwise returns `null`. |
| `refreshScene(scene: Scene): Promise<number>` | Function | Rebuilds all prefab instances within a given scene whose underlying prefab asset has changed. Returns the count of rebuilt instances. |
| `storeOverrides(scene: Scene): Promise<void>` | Function | Iterates over all prefab instances in a scene and caches/updates the instance overrides against their respective prefab data before saving. |
| `overrideCount(root: SceneEntity): Promise<number | null>` | Function | Calculates the number of overrides an instance has applied, excluding transformations that are part of the root entity's placement. Returns `null` if the prefab cannot be read. |
| `revert(root: SceneEntity): Promise<SceneEntity | null>` | Function | Reverts an instance's local changes back to the state defined by its prefab, while keeping the instance's current position. |
| `applyToPrefab(root: SceneEntity): Promise<SceneEntity | null>` | Function | Writes the instance's local changes into the source prefab asset and then refreshes all other instances of that prefab within the current scene to match the updated prefab. |
| `unlink(root: SceneEntity): void` | Function | Removes the link between a scene entity and its prefab, clearing all associated URI and override data on the entity. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service implements several synchronization patterns. `read` handles asset retrieval and type checking. `refreshScene` uses `refreshPrefabInstances` to reconcile instances against updated prefabs. `storeOverrides` builds a cache to efficiently read all necessary prefab data before saving. `applyToPrefab` involves reading the current state, generating a new prefab state using `prefabFromInstance`, updating the remote asset via `AssetService`, and then cascading the change to all related instances using `refreshPrefabInstance`.
- **Side Effects:** Interacts with the network via `AssetService` for reading and writing asset content. Mutates external state by emitting events (`onSceneUpdated`, `onEntitySelected`) on the `EditorService` and `SceneTreeService`.
- **Error Handling:** The `read` method uses a `try...catch` block to gracefully handle JSON parsing or asset retrieval failures, returning `null`. Other methods rely on checking for null/undefined engine components (`gl`, `scene`, `data`) before proceeding with operations.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`
- **Internal:** [app/api/services/asset.service.md]
- **Internal:** [editor/components/asset-explorer/prefab-link.service.ts](/editor/components/asset-explorer/prefab-link.service.ts) (Self-reference via injection)
- **Internal:** [editor/components/asset-explorer/prefab-link.service.ts](/editor/components/asset-explorer/prefab-link.service.ts) (Self-reference via injection)
- **Internal:** [editor/components/asset-explorer/prefab-link.service.ts](/editor/components/asset-explorer/prefab-link.service.ts) (Self-reference via injection)
- **Internal:** [editor/components/asset-explorer/prefab-link.service.ts](/editor/components/asset-explorer/prefab-link.service.ts) (Self-reference via injection)
- **Internal:** [editor/scene/texture-refs.md](/editor/scene/texture-refs.md)
