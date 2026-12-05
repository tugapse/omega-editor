## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetContextMenuComponent | [editor/components/asset-explorer/components/asset-context-menu/asset-context-menu.ts](/editor/components/asset-explorer/components/asset-context-menu/asset-context-menu.ts) |

This component is responsible for rendering and managing the interactive context menu displayed when a user interacts with an asset within the editor environment. Its primary function is to present a list of predefined actions to the user, allowing them to select a specific operation associated with the context.

It serves as a presentation layer component within the editor's UI structure. It receives configuration via inputs, such as the coordinates for display and the array of available actions, and communicates user selections or dismissal events back to parent components via its outputs, such as [AssetContextMenuComponent](/editor/components/asset-explorer/components/asset-context-menu/asset-context-menu.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `MenuAction` | Interface | Defines the structure for a single menu item, including ID, label, optional icon/shortcut, and state flags (danger, disabled, separator). |
| `AssetContextMenuComponent` | Class | The main component managing the context menu display and interaction. |
| `x` | Input | Required coordinate (x-axis) for positioning the menu. |
| `y` | Input | Required coordinate (y-axis) for positioning the menu. |
| `actions` | Input | Required array of `MenuAction` objects to populate the menu. |
| `picked` | Output | Emits the `id` of the action selected by the user. |
| `closed` | Output | Emits a signal when the menu is dismissed (e.g., by clicking outside or pressing Escape). |
| `pick(action: MenuAction, event: MouseEvent)` | Method | Handles the selection of a specific action, emitting the action's ID if it is not disabled. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component calculates its initial screen position during `ngAfterViewInit` to ensure it remains within the bounds of its container element, adjusting the provided `x` and `y` inputs if they fall outside the valid area. It listens globally for `mousedown` and `keydown.escape` events to handle dismissal logic.
- **Side Effects:** Interacts with the DOM via `ElementRef` to measure element dimensions and position. It emits events (`picked`, `closed`) which constitute external state changes for consuming components.
- **Error Handling:** The component checks if an action is disabled before emitting the `picked` event. Dismissal is handled by checking if the target of a `mousedown` event is contained within the component's element.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [AssetContextMenuComponent](/editor/components/asset-explorer/components/asset-context-menu/asset-context-menu.md)
