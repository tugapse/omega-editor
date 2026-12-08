## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetPlacementService | [editor/components/asset-explorer/asset-placement.service.ts](/editor/components/asset-explorer/asset-placement.service.ts) |

This component is responsible for handling the placement of assets—specifically prefabs and models—into the active scene within the editor environment. It provides the core logic for instantiating assets, whether they are pre-loaded prefabs or models that must first be imported into a usable prefab format.

It acts as a service layer within the editor architecture, coordinating interactions between the scene management system, the loading mechanism, and the asset import pipeline. It relies on other services like [LoadingService](/app/services/loading.service.md) and [EditorService](/editor/components/asset-explorer/editor.service.md) to access the necessary scene context and rendering capabilities.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `isPlaceable(file: Pick<FileEntry, 'name' | 'type'>): boolean` | Function | Determines if a given file entry is eligible for placement in the scene. |
| `isPlaceableModel(name: string): boolean` | Function | Checks if a given asset name corresponds to an importable model. |
| `AssetPlacementService` | Class | Manages the process of placing assets into the scene. |
| `place(file: FileEntry, parent?: Transform | null, at?: vec3): Promise<SceneEntity | null>` | Method | Places a prefab or imports and places a model's prefab, returning the resulting scene entity. |
| `placePrefab(prefab: FileEntry, parent?: Transform | null, at?: vec3): Promise<SceneEntity | null>` | Method | Instantiates and places a known prefab into the scene, optionally positioning it relative to a parent or world coordinates. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `place` method first checks if the asset is a model; if so, it attempts to import the model into a prefab format via `ModelImportService`. If successful or if it was already a prefab, it calls `placePrefab`. `placePrefab` reads the prefab data and uses `instantiatePrefab` to create the entity in the scene, handling positioning either relative to a provided `parent` or by calling `placeInFrontOfCamera` if no parent is specified.
- **Side Effects:** Interacts with the scene graph (mutating the scene via `editorService.scene`), emits events (`editorService.onSceneUpdated`, `sceneTree.onEntitySelected`), and utilizes the loading service to display progress indicators.
- **Error Handling:** The `place` method catches errors during model import, displaying a message via `LoadingService` and throwing an error if the import fails. `placePrefab` uses a `try...finally` block to ensure the loading indicator is hidden regardless of success or failure.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [LoadingService](/app/services/loading.service.md), [EditorService](/editor/components/asset-explorer/editor.service.md), [SceneTreeService](/editor/components/asset-explorer/scene-tree.service.md), [ModelImportService](/editor/components/asset-explorer/model-import.service.md)
