## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **TransformInspector** | [editor/inspectors/transform-inspector/transform-inspector.ts](/editor/inspectors/transform-inspector/transform-inspector.ts) |

This component is responsible for providing a user interface mechanism to inspect and manipulate the transform properties (position, rotation, and scale) of a `SceneEntity` within the editor environment. It handles user interactions such as dragging handles to adjust values, and provides controls for resetting these properties to default states.

Architecturally, `TransformInspector` functions as a dedicated UI component that consumes a `SceneEntity` via an `@Input()`. It interfaces heavily with the `omega-game-engine`'s `Transform` object to apply changes, and utilizes services like [ConfirmationService](/src/app/services/confirmation.service.md) to manage destructive operations like resetting the entity's transform.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TransformInspector` | Class | Manages the display and modification of a `SceneEntity`'s transform properties. |
| `entity` | Input | Binds the inspector to a specific `SceneEntity` whose transform will be manipulated. |
| `collapsed` | Input | Controls the collapsed state of the inspector panel. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages three primary interaction modes: translation (via `onSpanDrag` when `side` is 0), rotation (via `onSpanDrag` when `side` is 1), and scaling (via `onSpanDrag` when `side` is 2). The `performAction` method delegates these changes to the underlying `Transform` object. Input handlers (`onPositionChanged`, `onRotationChanged`, `onScaleChanged`) update the transform properties by reading values from DOM event targets and then calling setter methods on the `Transform`. The `onReset` method triggers a confirmation dialog before applying zero/unit values to the transform.
- **Side Effects:** Mutates the state of the `Transform` object associated with the bound `SceneEntity` by calling methods like `setLocalPosition`, `setLocalRotation`, `setLocalScale`, and `updateMatrices`. It also interacts with the [ConfirmationService](/src/app/services/confirmation.service.md) to prompt the user.
- **Error Handling:** The `onReset` method uses the `ConfirmationService` to conditionally execute the reset logic only if the user confirms the action.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@editor/directives/mouse-drag.directive`
- **Internal:** [InpectorTogglePanel](/editor/inspectors/transform-inspector/inpector-toggle-panel.md), [omega-game-engine](/omega-game-engine.md), [EngineLogger](/src/engine/logger.md), [Icon](/src/app/components/icon/icon.md), [ConfirmationService](/src/app/services/confirmation.service.md)