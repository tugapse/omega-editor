## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ModelImportService | /editor/components/asset-explorer/model-import.service.ts |

This component is responsible for handling the entire lifecycle of importing 3D model files (FBX, DAE) into the application's asset system, converting them into usable prefabs. Its primary responsibility is to interface with the game engine's model parsing capabilities (`modelToPrefab`) and persist the resulting prefab asset within the project structure.

It serves as a core service within the asset exploration workflow, acting as a bridge between raw model files and managed prefab assets. It relies on the [AssetService](/app/api/services/asset.service.md) to handle file I/O and the [AssetsExplorerService](/editor/components/asset-explorer/assets-explorer.service.md) to manage project context and asset lookups.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `isImportableModel(name: string): boolean` | Function | Checks if a given file name matches the pattern for importable 3D models (FBX or DAE). |
| `ModelImportReport` | Interface | A structure detailing the results of a model import operation, including asset references, counts, and any errors encountered. |
| `ModelImportService` | Class | Manages the logic for importing models, including checking for existing prefabs and performing the actual asset creation/update. |
| `prefabFor(model: FileEntry): Promise<FileEntry | null>` | Method | Attempts to find an existing prefab asset associated with a given model file entry. |
| `readPrefab(prefab: FileEntry): Promise<PrefabData>` | Method | Reads and parses the content of a specific prefab asset file entry. |
| `importModel(model: FileEntry, settings?: PrefabImportSettings): Promise<ModelImportReport>` | Method | Imports a single model, either creating a new prefab or updating an existing one based on provided settings. |
| `importModels(models: FileEntry[]): Promise<ModelImportReport[]>` | Method | Imports an array of models sequentially, returning a report for each. |
| `resolveProjectImage(path: string): string | undefined` | Method | Locates a corresponding project image asset for a given texture path, prioritizing matches based on path similarity. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `importModel` method first checks for an existing prefab using `prefabFor`. If found and no new settings are provided, it attempts to read the existing prefab's settings. It then calls `modelToPrefab` using the engine's GL context. If a prefab exists, it updates the existing asset via `api.updateRawAssetContent`; otherwise, it uploads a new prefab asset via `api.uploadAsset`.
- **Side Effects:** Interacts with `localStorage` to manage the `autoImport` setting. It calls `api.getTextAssetContent` and `api.updateRawAssetContent` (network/API interaction) and `api.uploadAsset` (network/API interaction).
- **Error Handling:** Catches errors during the import process, logging them to the console and populating the `error` field in the `ModelImportReport`. It also handles errors during prefab reading by falling back to default import settings.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `omega.assetExplorer.autoImportModels` — Boolean flag stored in `localStorage` determining if model uploads should automatically create a prefab.

**Module Dependencies:**
- **Standard/External:** `rxjs`
- **Internal:** [app/api/services/asset.service.ts](/app/api/services/asset.service.md), [editor/components/asset-explorer/assets-explorer.service.ts](/editor/components/asset-explorer/assets-explorer.service.md)
