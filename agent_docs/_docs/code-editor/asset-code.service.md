## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetCodeService | /src/code-editor/asset-code.service.ts |

This component is responsible for managing user-defined script assets within a project context. It acts as a high-level interface to the underlying asset management system, allowing developers to load, save, and publish code assets (scripts and compiled bundles) associated with a specific project ID. It handles the retrieval of individual script contents and ensures the presence of a default entry script if one is missing.

Architecturally, `AssetCodeService` functions as a core service layer within the application. It orchestrates interactions between the `HttpClient` for fetching engine typings and the `AssetService` for all CRUD operations on assets, effectively abstracting the low-level asset storage mechanisms for code-related operations.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| ScriptFile | Interface | Defines the structure for a user script, containing its path, asset ID, and content. |
| loadWorkspace | Method | Loads all scripts for a given project ID, fetching content for each script asset. It ensures the entry script exists. |
| createScript | Method | Uploads a new script asset to the project's script directory and returns the resulting `ScriptFile`. |
| saveScript | Method | Updates the content of an existing script asset identified by its `assetId`. |
| deleteScript | Method | Removes a script asset from the project using its `assetId`. |
| engineTypings | Method | Fetches the engine's single-file typings (`omega-game-engine.d.ts`) from a specific API endpoint. |
| publishBundle | Method | Uploads the compiled code bundle to the designated bundle path, overwriting any existing version. |
| findBundleAssetId | Method | Searches for and returns the asset ID corresponding to the compiled bundle (`Build/scripts.js`) for a project, or null if not found. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `loadWorkspace` method first retrieves a list of all assets for a project. It filters these assets to find those designated as scripts, then concurrently fetches the content for each script. It then checks if the required `ENTRY_SCRIPT` exists; if not, it calls `createScript` to generate and add the default entry script. The `upload` helper method abstracts the process of creating a `File` object from content and using `AssetService.uploadAsset`.
- **Side Effects:** The code extensively interacts with the network via `HttpClient` (for `engineTypings`) and `AssetService` (for `listAssets`, `getTextAssetContent`, `updateRawAssetContent`, `deleteAsset`, and `uploadAsset`). It creates and manipulates `File` objects in memory for uploads.
- **Error Handling:** The use of `firstValueFrom` suggests that asynchronous operations are expected to resolve successfully; however, no explicit `try...catch` blocks are present in the public methods to handle API failures, relying on the underlying RxJS/Promise mechanisms to propagate errors.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common/http`, `rxjs`
- **Internal:** [AssetService](/src/app/api/services/asset.service.ts), [AssetResponse](/src/app/api/models/omega-api.models.ts)