## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EditorVectorGizmoComponent** | [src/editor/components/inspector-components/vector-inspector/component/vector-gizmo.ts](/src/editor/components/inspector-components/vector-inspector/component/vector-gizmo.ts) |

This component is responsible for rendering an interactive 3D gizmo representation using an HTML Canvas element. Its primary function is to allow users to manipulate the X, Y, and Z parameters of a vector property by clicking and dragging on the canvas surface. It supports two interaction modes: 'trackball' for manipulating X and Y, and 'roll' for manipulating Z.

This component serves as a specialized UI component within the editor's inspector panel. It takes numerical inputs (`x`, `y`, `z`) and emits events (`valueChange`) whenever the user interacts with the gizmo, allowing parent components to update the underlying vector data model.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `x` | Input | Binds the initial X coordinate value for the gizmo. |
| `y` | Input | Binds the initial Y coordinate value for the gizmo. |
| `z` | Input | Binds the initial Z coordinate value for the gizmo. |
| `valueChange` | Output | Emits an event containing the updated index and new value when a parameter is changed by user interaction. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes a 2D rendering context in `ngAfterViewInit`. It uses mouse event listeners (`onMouseDown`, `onMouseMove`, `onMouseUp`) to determine the interaction mode ('trackball' or 'roll') based on the click location relative to the canvas radii. During dragging, it calculates deltas (for trackball) or angular differences (for roll) and emits corresponding updates via `valueChange`. The `drawGizmo` method handles rendering the circular gizmo structure and drawing a rotational indicator based on the current `z` input.
- **Side Effects:** Mutates external state by emitting events (`valueChange`) to notify parent components of changes. It directly interacts with the DOM via `ElementRef` to access and draw on the `<canvas>`.
- **Error Handling:** The component uses the non-null assertion operator (`!`) when retrieving the canvas context (`this.canvasRef.nativeElement.getContext('2d')!`), assuming the context will always be available after `ngAfterViewInit`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None