## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetsExplorerService | [/editor/components/asset-explorer/assets-explorer.service.ts](/editor/components/asset-explorer/assets-explorer.service.ts) |

This component serves as the central state management service for the Asset Explorer panel, providing a unified interface for viewing, navigating, and manipulating project assets. Its primary responsibility is to abstract the complex asynchronous operations—such as fetching file lists, managing folder hierarchies, and handling user interactions like renaming or deleting—into observable and reactive state signals.

It acts as a core service layer within the application architecture, mediating between the UI components (which only render the state) and the backend API services like [AssetService](/app/api/services/asset.service.md) and [ProjectService](/app/api/services/project.service.md). It manages the entire lifecycle of the asset view, including persistence of user preferences via `localStorage` and integration with the global editor state via [EditorStateService](/../../services/editor-state.service.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ViewMode` | Type | Defines the display mode for assets: 'grid' or 'list'. |
| `Notice` | Interface | Structure for displaying transient user notifications, containing text and type ('info' or 'error'). |
| `AssetsExplorerService` | Class | Manages the state and logic for the Asset Explorer panel. |
| `errorMessage` | Function | Utility to parse HTTP errors into a user-friendly string, providing a fallback. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service uses Angular signals (`signal`, `computed`) to derive complex views like `folderPaths`, `tree`, and `entries` from raw data (`files`, `explicitFolders`). It manages state transitions based on user actions (e.g., `navigate`, `select`, `rename`) which trigger API calls via injected services. State persistence is handled by effects that synchronize view settings (`viewMode`, `sortKey`, `sortDesc`) with `localStorage`.
- **Side Effects:** Interacts with the network via `AssetService` and `ProjectService` to load and modify assets. Reads and writes to `localStorage` for preference persistence. Interacts with the DOM via `window.location.assign` in `openScene` and `navigator.clipboard.writeText` in `copyReference`.
- **Error Handling:** Uses `try...catch` blocks extensively around API calls, routing errors through the `fail` method, which in turn calls `notify` using the `errorMessage` utility.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `omega.assetExplorer` — Key used in `localStorage` to store the user's preferred view mode, sorting key, and sort direction.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `localStorage`, `window`, `navigator.clipboard`
- **Internal:** [AssetService](/app/api/services/asset.service.md), [ProjectService](/app/api/services/project.service.md), [ConfirmationService](/app/services/confirmation.service.md), [EditorStateService](/../../services/editor-state.service.md), [app/api/models/omega-api.models.ts](/app/api/models/omega-api.models.md), [code-editor/script-templates.ts](/code-editor/script-templates.md), [code-editor/script-workspace.ts](/code-editor/script-workspace.ts), [editor/scene/default-scene.ts](/editor/scene/default-scene.ts)
