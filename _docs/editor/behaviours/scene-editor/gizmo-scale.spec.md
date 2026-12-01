## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **gizmoScreenScale** | [src/editor/behaviours/scene-editor/gizmo-scale.spec.ts](/src/editor/behaviours/scene-editor/gizmo-scale.spec.ts) |

This component serves as a unit test suite for the `gizmoScreenScale` function, which calculates the appropriate scaling factor for gizmos based on camera perspective and distance. Its primary responsibility is to verify that the scaling logic correctly maintains a consistent visual size on the screen regardless of the object's distance from the camera, provided the camera's field of view is constant.

This test file acts as a validation layer within the testing infrastructure of the editor. It specifically tests the behavior of `gizmoScreenScale` against mock camera setups derived from [Camera](/omega-game-engine.md) and relies on constants defined in [gizmos-behaviour](/src/editor/behaviours/scene-editor/gizmos-behaviour.md) to assert expected visual outcomes.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `gizmoScreenScale` | Function | Calculates the screen-space scale factor for a given object position and distance relative to a camera. Accepts `Camera`, an array representing world coordinates, and a distance parameter. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The tests verify two primary scenarios: first, that the scale factor scales proportionally with distance (e.g., 10x farther results in a 10x difference in scale factor). Second, it verifies the baseline scale factor when the camera or viewport context is null or zeroed out, asserting a default return value of 1.
- **Side Effects:** None. The code executes pure function calls and assertions against mock objects.
- **Error Handling:** The tests explicitly check the fallback behavior of `gizmoScreenScale` when provided with `null` for the camera argument, expecting a return value of 1.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [Camera](/omega-game-engine.md), [gizmos-behaviour](/src/editor/behaviours/scene-editor/gizmos-behaviour.md).