## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ModelImportDialogComponent | [editor/components/asset-explorer/components/import-dialog/model-import-dialog.ts](/editor/components/asset-explorer/components/import-dialog/model-import-dialog.ts) |

This component manages the user interface and state for reviewing and modifying the results of a model import process. Its primary responsibility is to allow developers to adjust parameters such as scaling, collider type, and texture assignments for imported models before finalizing the import settings.

It functions as a critical presentation layer component within the asset pipeline. It consumes import reports via inputs, manages draft modifications internally, and emits events (`reimport`, `place`) when the user confirms changes or dismisses the dialog, interfacing with services like [ModelImportReport](/editor/components/asset-explorer/components/import-dialog/model-import-dialog.md) for final actions.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ModelImportDialogComponent` | Class | Manages the state and interaction logic for model import review. |
| `reports` | Input | Required array of `ModelImportReport` objects containing import results. |
| `images` | Input | Optional array of `FileEntry` objects representing project images for texture selection. |
| `busy` | Input | Optional string indicating the current loading state. |
| `reimport` | Output | Emitted when the user requests a re-import with modified settings. |
| `place` | Output | Emitted when the user confirms the current settings and places the model. |
| `closed` | Output | Emitted when the dialog is closed. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component maintains a map of draft settings (`drafts`) keyed by model ID. It provides methods (`draft`, `edit`, `pickTexture`) to retrieve or modify these drafts based on the initial `ModelImportReport`. The `submit` method compiles the current draft settings into a `PrefabImportSettings` object, omitting defaults, and emits the `reimport` event.
- **Side Effects:** None. The component manages internal state and emits events; it does not directly interact with the filesystem or network.
- **Error Handling:** The `failed` computed property filters the input `reports` to count models that have an error flag set, providing a reactive count of failures.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [omega-game-engine](/omega-game-engine)
