## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetContextMenuComponent | [src/editor/components/asset-explorer/components/asset-context-menu/asset-context-menu.ts](/src/editor/components/asset-explorer/components/asset-context-menu/asset-context-menu.ts) |

This component is responsible for rendering and managing a context menu that appears when a user interacts with an asset within the editor. Its primary function is to display a list of actionable items (`MenuAction[]`) and handle the user's selection, emitting an event when an action is picked. It ensures the menu remains within the bounds of its parent container and dismisses itself upon external clicks or pressing the Escape key.

Architecturally, this component serves as a specialized UI component within the asset explorer feature set. It consumes required positional data (`x`, `y`) and the list of available actions via inputs, and communicates user intent (selection or dismissal) via its `picked` and `closed` outputs.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| MenuAction | Interface | Defines the structure for a single menu item, including `id`, `label`, optional `icon`, `shortcut`, `danger`, `disabled`, and `separator`. |
| AssetContextMenuComponent | Class | The main component managing the context menu display, accepting position and actions as inputs and emitting selection/close events. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component calculates its initial position (`pos`) in `ngAfterViewInit` by determining the boundaries of the menu element and its parent container, ensuring the menu does not overflow the available space relative to the provided `x` and `y` coordinates. It listens globally for `mousedown` and `keydown.escape` events to manage its visibility state.
- **Side Effects:** The component emits events (`closed`, `picked`) which signal state changes to its parent components. It interacts with the DOM via `ElementRef` to measure dimensions and check for clicks outside its bounds.
- **Error Handling:** The `ngAfterViewInit` method includes null checks (`box?.width ?? window.innerWidth`) to prevent runtime errors if the offset parent is not available, providing safe fallbacks for boundary calculations.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None