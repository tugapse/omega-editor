## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ModelImportService | [src/editor/components/asset-explorer/model-import.service.ts](/src/editor/components/asset-explorer/model-import.service.ts) |

This component is responsible for handling the entire lifecycle of importing 3D model files (like FBX or DAE) into the editor environment, converting them into reusable prefab assets. Its primary responsibility is to interface with the game engine's model parsing logic (`modelToPrefab`) and manage the persistence of the resulting prefab asset within the project's asset system.

It functions as a core service layer within the editor architecture, mediating between the raw model files and the structured prefab assets. It relies heavily on [AssetService](/src/app/api/services/asset.service.md) for asset I/O and [EditorService](/src/editor/services/editor.service.md) for accessing the rendering context (GL).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `isImportableModel(name: string): boolean` | Function | Checks if a given file name matches the pattern for importable 3D models (`.fbx` or `.dae`). |
| `ModelImportReport` | Interface | A structure detailing the outcome of a model import, including the resulting prefab, import settings, and any errors encountered. |
| `ModelImportService` | Class | Manages the logic for importing models, including auto-import configuration and prefab resolution. |
| `ModelImportService.autoImport` | Getter/Setter | Controls whether model uploads automatically trigger prefab creation, persisting this preference in `localStorage`. |
| `ModelImportService.prefabFor(model: FileEntry): Promise<FileEntry \| null>` | Method | Attempts to find an existing prefab asset associated with a given model file, preferring one located adjacent to the model. |
| `ModelImportService.readPrefab(prefab: FileEntry): Promise<PrefabData>` | Method | Reads and parses the content of a specified prefab asset file from the asset service. |
| `ModelImportService.importModel(model: FileEntry, settings?: PrefabImportSettings): Promise<ModelImportReport>` | Method | Imports a single model, either creating a new prefab or updating an existing one based on provided settings. |
| `ModelImportService.importModels(models: FileEntry[]): Promise<ModelImportReport[]>` | Method | Imports an array of models sequentially, returning an array of corresponding import reports. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `importModel` method first checks for existing prefabs using `prefabFor`. If an existing prefab is found and no new settings are provided, it attempts to read the existing settings. It then calls `modelToPrefab` using the editor's GL context. If a prefab exists, it updates the existing asset content; otherwise, it uploads a new prefab asset.
- **Side Effects:** The component interacts heavily with the network via `AssetService` (reading/writing asset content) and mutates global state via `localStorage` for the `autoImport` flag. It also relies on the `EditorService` to have an active rendering context (`this.editor.gl`).
- **Error Handling:** Errors during model parsing or asset reading are caught in `importModel`, resulting in the `ModelImportReport` containing an `error` string. The `readPrefab` method explicitly throws an error if no project is open or if the asset content is not valid prefab data.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `rxjs`, `localStorage` (Browser API)
- **Internal:** [AssetService](/src/app/api/services/asset.service.md), [EditorService](/src/editor/services/editor.service.md), [AssetsExplorerService](/src/editor/components/asset-explorer/assets-explorer.service.md)