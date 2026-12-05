## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TransformInspector | [editor/inspectors/transform-inspector/transform-inspector.ts](/editor/inspectors/transform-inspector/transform-inspector.ts) |

This component is responsible for providing a user interface layer to manipulate the spatial properties (position, rotation, and scale) of a `SceneEntity` within the application's editor environment. It translates user interactions, such as dragging or input changes, into direct modifications of the entity's underlying `Transform` component.

It functions as a specialized inspector panel, integrating with core engine concepts like `SceneEntity` and `Transform`. It relies on services like [ConfirmationService](/app/services/confirmation.service.md) for user confirmations and utilizes directives like [DragHandleDirective](/editor/directives/mouse-drag.directive.md) to capture interactive drag events.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TransformInspector` | Class | Manages the display and modification of an entity's transform properties. |
| `entity` | Input | Binds the component to a `SceneEntity` object, initializing the internal `transform` reference. |
| `collapsed` | Input | A boolean flag controlling the visibility state of the inspector panel. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages three primary interaction modes: direct input binding for position, rotation, and scale changes; drag-based manipulation via `onSpanDrag`, which calculates deltas and calls `performAction`; and a reset function that reverts transform values to identity (0, 0, 0 or 1, 1, 1). The `performAction` method routes the input delta to the appropriate transform method (`translate`, `rotate`, or `setLocalScale`).
- **Side Effects:** The code mutates the state of the bound `Transform` object, which in turn updates the entity's world matrices via `transform.updateMatrices()`. It also interacts with the external state management via `ConfirmationService` for the reset operation.
- **Error Handling:** The `onReset` method uses `ConfirmationService` to guard the state mutation, ensuring that transform reset only occurs if the user explicitly confirms the action.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:**
    - [InpectorTogglePanel](/editor/inspectors/transform-inspector/inpector-toggle-panel.md)
    - [DragHandleDirective](/editor/directives/mouse-drag.directive.md)
    - [Icon](/app/components/icon/icon.md)
    - [ConfirmationService](/app/services/confirmation.service.md)
    - `omega-game-engine` (Used for `SceneEntity` and `Transform`)
    - [EngineLogger](/engine/logger.md)
