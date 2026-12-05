## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetGridComponent | [editor/components/asset-explorer/components/asset-grid/asset-grid.ts](/editor/components/asset-explorer/components/asset-grid/asset-grid.ts) |

This component is responsible for rendering the contents of a directory—files and folders—in a visual grid format, optionally supporting a sortable list view. Its primary responsibility is to display the `AssetEntry` data provided to it, managing the visual state, and reporting user interactions such as clicks, drag operations, and renaming events to its parent explorer component.

It functions as a presentation layer component within the broader asset explorer architecture. It consumes input properties like `entries`, `mode`, and `sortKey` to determine how the assets are displayed, and it emits events like `itemClick` and `dropOnFolder` to allow higher-level components, such as the main explorer view, to execute business logic based on user actions.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| EntryClick | Interface | Defines the structure for an entry click event, containing the `AssetEntry` and the `MouseEvent`. |
| AssetGridComponent | Class | The main component responsible for rendering and managing asset grid interactions. |
| itemClick | Output | Emits an `EntryClick` object when an asset entry is clicked. |
| itemOpen | Output | Emits the `AssetEntry` when an entry is opened (e.g., navigating into a folder). |
| itemMenu | Output | Emits an `EntryClick` object when an entry menu is triggered. |
| renameCommit | Output | Emits an object containing the `AssetEntry` and the new base name upon successful renaming. |
| renameCancel | Output | Emits a void signal when a renaming operation is cancelled. |
| itemDragStart | Output | Emits an object containing the `AssetEntry` and `DragEvent` when dragging starts. |
| dropOnFolder | Output | Emits an object containing the target folder path and the `DragEvent` upon a successful drop. |
| sort | Output | Emits the current `SortKey` when the sorting criteria is changed. |
| visible | Output | Emits a `FileEntry` when a thumbnail URL is generated or updated. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages the display state based on input properties like `mode` and `sortKey`. It handles complex logic for determining the display name (`editableName`) and file extension (`extension`) based on whether an entry is a file or a folder. It implements drag-and-drop handlers (`onDragOver`, `onDrop`) to manage folder targeting and uses `ngAfterViewChecked` to automatically focus the rename input field when renaming is active.
- **Side Effects:** Interacts with the DOM via `ElementRef` to focus input fields during renaming. It emits events that trigger external state changes in parent components (e.g., file system operations implied by `renameCommit` or `dropOnFolder`).
- **Error Handling:** The component handles renaming cancellation via the `Escape` key press, emitting `renameCancel`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/common`
- **Internal:** [../../asset-paths](/editor/components/asset-explorer/components/asset-grid/../../asset-paths.md), [../../assets-explorer.service](/editor/components/asset-explorer/components/asset-grid/../../assets-explorer.service.md), [../../asset-drag](/editor/components/asset-explorer/components/asset-grid/../../asset-drag.md)
