## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorVectorGizmoComponent | [editor/components/inspector-components/vector-inspector/component/vector-gizmo.ts](/editor/components/inspector-components/vector-inspector/component/vector-gizmo.ts) |

This component provides a visual, interactive gizmo element rendered on an HTML canvas, allowing users to manipulate 3D vector properties (X, Y, Z) through mouse interactions. It implements two distinct interaction modes—'trackball' for positional adjustments and 'roll' for rotational adjustments—based on where the user clicks within the gizmo's circular area.

As a UI component, `EditorVectorGizmoComponent` serves as an input mechanism within the editor's inspector panel. It translates raw mouse events into structured data updates, emitting these changes via the `valueChange` output event, which is consumed by parent components responsible for updating the underlying data model.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `x` | Input | Binds to the X coordinate value of the vector. |
| `y` | Input | Binds to the Y coordinate value of the vector. |
| `z` | Input | Binds to the Z coordinate value of the vector. |
| `valueChange` | Output | Emits an event containing the updated index and new value for the manipulated vector component. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes a 2D rendering context upon view initialization. It uses `ngOnChanges` to redraw the gizmo whenever input properties (`x`, `y`, `z`) change. Mouse events trigger state changes (`isDragging`, `dragMode`) and calculate transformations based on mouse delta or angular change. The `onMouseMove` handler emits updates based on whether the drag mode is 'trackball' (updating X/Y) or 'roll' (updating Z).
- **Side Effects:** Mutates the internal state (`isDragging`, `dragMode`, `lastMouse`). It emits events (`valueChange`) which signal external state changes.
- **Error Handling:** The component uses the non-null assertion operator (`!`) when accessing the canvas context (`this.ctx = this.canvasRef.nativeElement.getContext('2d')!`), implying an expectation that the context will always be available.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None