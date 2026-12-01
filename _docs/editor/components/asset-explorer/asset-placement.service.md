## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetPlacementService | /editor/components/asset-explorer/asset-placement.service.ts |

This component is responsible for handling the placement of assets—specifically prefabs or models—into the active scene within the editor environment. It manages the logic for determining if a file is placeable and orchestrates the process of instantiating the correct scene entity based on user interaction (like double-clicking or dropping).

It acts as a core service within the editor workflow, bridging the gap between the asset explorer (where assets are selected) and the scene management system. It relies on services like [LoadingService](/src/app/services/loading.service.md), [EditorService](/editor/services/editor.service.md), and [SceneTreeService](/editor/services/scene-tree.service.md) to access the current scene state, handle loading indicators, and update the scene tree selection.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| isPlaceable | Function | Checks if a given file entry is a placeable asset, supporting prefabs or importable models. |
| isPlaceableModel | Function | Checks if a given model name is importable. |
| AssetPlacementService | Class | Manages the placement logic for assets in the scene. |
| place | Method | Places a prefab or a model's prefab. If it's a model, it first attempts to import the necessary prefab. |
| placePrefab | Method | Instantiates and places a prefab asset into the scene, handling positioning relative to a parent or the camera. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `place` method first checks if the asset is an importable model. If so, it attempts to retrieve an existing prefab via `ModelImportService.prefabFor()`. If none exists, it initiates an import via `ModelImportService.importModel()`, which returns a report containing the newly created prefab data. The `placePrefab` method then reads the prefab data using `ModelImportService.readPrefab()` and uses `instantiatePrefab` to create the entity in the scene. Positioning logic (`placeInFrontOfCamera`) is applied if no parent transform is provided.
- **Side Effects:** Mutates external state by:
    - Interacting with the scene graph via `instantiatePrefab` and updating the scene via `editorService.onSceneUpdated.emit(scene)`.
    - Updating the selection state in the scene tree via `sceneTree.onEntitySelected.emit(root)`.
    - Displaying loading indicators via `loading.show()` and `loading.hide()`.
- **Error Handling:** The `place` method catches errors during model import, throwing an error if the import report indicates failure. The `placePrefab` method uses a `try...finally` block to ensure the loading indicator is hidden regardless of success or failure.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:**
    - [LoadingService](/src/app/services/loading.service.md)
    - [EditorService](/editor/services/editor.service.md)
    - [SceneTreeService](/editor/services/scene-tree.service.md)
    - [ModelImportService](/editor/components/asset-explorer/model-import.service.md)