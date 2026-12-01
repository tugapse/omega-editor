## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ModelImportDialogComponent | /editor/components/asset-explorer/components/import-dialog/model-import-dialog.ts |

This component manages the user interface and state logic for reviewing and modifying the results of a model import process. It allows users to inspect the `ModelImportReport` for various models, adjust parameters like scale and collider type, and manually select missing texture assets from a provided list of project images.

It functions as a specialized UI component within the asset explorer workflow. It consumes `ModelImportReport[]` via an input and emits events (`reimport`, `place`, `closed`) when the user decides to re-import with modified settings, finalize the import, or close the dialog, interacting with the data structures defined in `omega-game-engine` and `../../asset-paths`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `reports` | Input | Required array of `ModelImportReport` objects detailing the results of model imports. |
| `images` | Input | Optional array of `FileEntry` objects representing project images available for texture selection. |
| `busy` | Input | Optional string indicating the current busy state of the dialog. |
| `reimport` | Output | Emitted when the user submits changes to re-import a model, carrying the report and new settings. |
| `place` | Output | Emitted when the user confirms the current state of the reports, finalizing the import. |
| `closed` | Output | Emitted when the dialog is dismissed. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component maintains an internal state (`drafts`) mapping model IDs to `Draft` objects, which track user modifications. Methods like `draft`, `edit`, and `pickTexture` manage the creation and updating of these draft settings based on the incoming `ModelImportReport`. The `submit` method aggregates the current draft settings into a `PrefabImportSettings` object and emits the `reimport` event, while also clearing the model from the internal draft map.
- **Side Effects:** None. The component manages internal state and emits events but does not directly interact with the filesystem or network.
- **Error Handling:** The `failed` computed property filters reports where `r.error` is true, providing a count of failed imports. Fallback values (e.g., `1` for scale, `'none'` for collider) are used when settings are missing from the original report.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [PrefabImportSettings](/omega-game-engine.md), [FileEntry](/../../asset-paths.md), [ModelImportReport](/../../model-import.service.md)