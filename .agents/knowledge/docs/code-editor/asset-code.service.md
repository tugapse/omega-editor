## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetCodeService | [src/code-editor/asset-code.service.ts](/src/code-editor/asset-code.service.ts) |

This component is responsible for managing user-defined script assets within a project environment. Its primary responsibility is to load, save, delete, and publish code assets, treating them as text files stored under a specific directory structure (`Scripts/`). It abstracts the underlying asset management operations by interacting with the project's API services.

It functions as a service layer component within the application architecture. It relies heavily on [AssetService](/app/api/services/asset.service.md) to perform CRUD operations on assets and uses `HttpClient` to fetch external resources like engine typings. It provides methods to manage the entire script workspace for a given project ID.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ScriptFile` | Interface | Defines the structure for a script asset, containing its path, asset ID, and content. |
| `loadWorkspace(projectId: string): Promise<ScriptFile[]>` | Function | Retrieves all script assets for a given project ID, ensuring the entry script exists if missing. |
| `createScript(projectId: string, path: string, content: string): Promise<ScriptFile>` | Function | Uploads a new script asset to the project's asset storage. |
| `saveScript(projectId: string, file: ScriptFile, content: string): Promise<void>` | Function | Updates the content of an existing script asset. |
| `deleteScript(projectId: string, file: ScriptFile): Promise<void>` | Function | Removes a script asset from the project. |
| `engineTypings(): Promise<string>` | Function | Fetches the engine's single-file typings from a predefined API endpoint. |
| `publishBundle(projectId: string, code: string): Promise<void>` | Function | Uploads the compiled code bundle to the designated bundle path. |
| `findBundleAssetId(projectId: string): Promise<string | null>` | Function | Locates the asset ID corresponding to the compiled bundle file. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `loadWorkspace` method first lists all assets for a project, filters them to find script assets, and then concurrently fetches the content for each script. It checks if the mandatory entry script exists; if not, it calls `createScript` to generate a default template. Other methods handle atomic updates or deletions via the injected `AssetService`.
- **Side Effects:** Interacts with the network via `HttpClient` (for `engineTypings`) and the injected `AssetService` (for all asset loading, saving, deleting, and uploading). It creates and uploads files to the backend asset system.
- **Error Handling:** Relies on `firstValueFrom` to handle RxJS observables, implicitly propagating errors from the underlying API calls.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`, `@angular/common/http`
- **Internal:** [AssetService](/app/api/services/asset.service.md), [AssetResponse](/app/api/models/omega-api.models.md)
