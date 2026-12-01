## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetCodeService | [src/code-editor/asset-code.service.ts](/src/code-editor/asset-code.service.ts) |

This component is responsible for managing user-defined script assets within a project context, treating these scripts as text assets stored under a specific directory (`Scripts/`). Its primary responsibility is to load, save, and delete these script files, providing a layer of abstraction over the underlying asset management system. It also handles the creation and publishing of the main compiled bundle.

It functions as a service layer, mediating between the application logic and the low-level asset operations provided by [AssetService](/src/app/api/services/asset.service.md). It integrates HTTP communication for fetching engine typings and uses utility functions from [script-workspace](/src/code-editor/script-workspace.md) to determine asset paths.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| ScriptFile | Interface | Defines the structure for a user script, containing its path, asset ID, and content. |
| AssetCodeService | Class | Manages the lifecycle of script assets for a given project ID. |
| loadWorkspace(projectId: string): Promise<ScriptFile[]> | Method | Fetches all script assets for a project, ensuring the entry script exists if missing. |
| createScript(projectId: string, path: string, content: string): Promise<ScriptFile> | Method | Uploads a new script asset to the designated scripts directory. |
| saveScript(projectId: string, file: ScriptFile, content: string): Promise<void> | Method | Updates the content of an existing script asset identified by its `assetId`. |
| deleteScript(projectId: string, file: ScriptFile): Promise<void> | Method | Removes a script asset from the project. |
| engineTypings(): Promise<string> | Method | Fetches the engine's single-file typings from a specific API endpoint. |
| publishBundle(projectId: string, code: string): Promise<void> | Method | Uploads the compiled JavaScript bundle to the designated bundle path. |
| findBundleAssetId(projectId: string): Promise<string | null> | Method | Retrieves the asset ID corresponding to the compiled bundle file. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `loadWorkspace` method first lists all assets, filters for script assets, and then concurrently fetches the content for each script. It checks if the entry script (`ENTRY_SCRIPT`) exists; if not, it calls `createScript` using a template. The `upload` helper method abstracts the file creation process by determining the file name and parent folder from the provided virtual path.
- **Side Effects:** Interacts heavily with the network via `HttpClient` (for `engineTypings` and asset content retrieval) and mutates external state by calling `AssetService` methods (`listAssets`, `getTextAssetContent`, `updateRawAssetContent`, `deleteAsset`, `uploadAsset`).
- **Error Handling:** Relies on `firstValueFrom` to resolve RxJS Observables, implicitly handling asynchronous flow control. No explicit `try...catch` blocks are present for generalized error handling, relying on the promise rejection mechanism of the underlying services.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs` (via `firstValueFrom`), `@angular/core`, `@angular/common/http`.
- **Internal:** [AssetService](/src/app/api/services/asset.service.md), [script-workspace](/src/code-editor/script-workspace.md), [script-templates](/src/code-editor/script-templates.md).