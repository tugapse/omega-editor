## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorVectorGizmoComponent | [editor/components/inspector-components/vector-inspector/component/vector-gizmo.ts](/editor/components/inspector-components/vector-inspector/component/vector-gizmo.ts) |

This component provides a visual, interactive gizmo element rendered on an HTML Canvas, allowing users to manipulate 3D vector properties (X, Y, Z) through mouse interaction. Its primary responsibility is to translate mouse events (clicks, drags) into continuous updates of the component's input values, which are then emitted to the parent system.

It functions as a specialized UI control within the application's editor environment. It receives initial state via `@Input()` properties (x, y, z) and communicates changes back up the component tree via the `@Output()` `valueChange` event. It is a core interactive element within the vector inspector subsystem, likely coordinating with other components like [VectorInspector](/editor/components/inspector-components/vector-inspector/component/vector-inspector.md) to manage object transformations.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `x` | Input | The initial X coordinate value for the gizmo. |
| `y` | Input | The initial Y coordinate value for the gizmo. |
| `z` | Input | The initial Z coordinate value for the gizmo. |
| `valueChange` | Output | Emits an event containing the index and new value when a manipulation occurs. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes a 2D rendering context upon view initialization. It handles mouse down events to determine if the interaction is a 'trackball' (affecting X/Y) or a 'roll' (affecting Z) mode. Mouse move listeners track movement, calculating deltas based on the determined drag mode, and emitting updates. The `drawGizmo` method renders concentric circles and a manipulable line segment on the canvas, with the line's rotation being controlled by the Z input.
- **Side Effects:** Interacts with the DOM (Canvas element) for rendering and event listening. It emits events (`valueChange`) which constitute external state mutation relative to the component's parent.
- **Error Handling:** The code assumes the canvas context can be retrieved (`this.ctx = this.canvasRef.nativeElement.getContext('2d')!`). No explicit try/catch blocks are present for rendering or input handling.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [editor/components/inspector-components/vector-inspector/component/vector-gizmo.ts](/editor/components/inspector-components/vector-inspector/component/vector-gizmo.ts)
