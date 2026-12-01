## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TransformInspector | [editor/inspectors/transform-inspector/transform-inspector.ts](/editor/inspectors/transform-inspector/transform-inspector.ts) |

This component is responsible for providing a user interface to inspect and modify the transformation properties (position, rotation, and scale) of a `SceneEntity` within the editor environment. It manages the interaction logic for dragging controls, updating the underlying `Transform` object, and presenting the current state of the entity's geometry data to the user.

It functions as a specialized UI component within the editor framework, integrating with the core game engine's data structures (`omega-game-engine`). It relies on services like [ConfirmationService](/src/app/services/confirmation.service.md) to handle destructive operations, and utilizes directives like [DragHandleDirective](/editor/directives/mouse-drag.directive.md) to capture user input for manipulation.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| TransformInspector | Class | Manages the display and modification of a `SceneEntity`'s transform properties. |
| entity | Input | Binds the component to a specific `SceneEntity` whose transform will be inspected. |
| collapsed | Input | A boolean flag controlling the visibility state of the inspector panel. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component maintains internal state for scale factors (`scaleX`, `scaleY`, `scaleZ`) and exposes methods (`onPositionChanged`, `onRotationChanged`, `onScaleChanged`) to update the entity's transform properties based on user input events. The `performAction` method dispatches updates to the transform based on an index (0 for translation, 1 for rotation, 2 for scaling). The `onReset` method triggers a confirmation flow before applying zero/unit transformations.
- **Side Effects:** Mutates the state of the `Transform` object associated with the bound `SceneEntity` by calling methods like `setLocalPosition`, `setLocalRotation`, and `setLocalScale`. It also interacts with the [ConfirmationService](/src/app/services/confirmation.service.md) to prompt the user for confirmation before resetting values.
- **Error Handling:** The `onReset` method uses the `ConfirmationService` to gate the reset operation, preventing immediate state mutation if the user cancels the confirmation dialog.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@editor/directives/mouse-drag.directive`, `omega-game-engine`, `src/engine/logger`, `src/app/components/icon/icon`, `src/app/services/confirmation.service`.
- **Internal:** [InpectorTogglePanel](/editor/inspectors/transform-inspector/inpector-toggle-panel.md), [DragHandleDirective](/editor/directives/mouse-drag.directive.md), [Icon](/src/app/components/icon/icon.md), [ConfirmationService](/src/app/services/confirmation.service.md).