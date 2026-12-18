# VectorInspector (`src/editor/inspectors/controls/vector-inspector/vector-inspector.ts`)

This component manages the display and editing of vector properties within the editor inspector panel, supporting both numerical input fields and interactive gizmo manipulation.

## Look here to
- How do I enable or disable the interactive gizmo mode for vector editing?
- Where do I change the default vector components displayed (e.g., from 'x,y,z,w' to something else)?
- How can I modify the scaling factor applied when using the vector gizmo?
- What is the mechanism for notifying other parts of the editor when the vector value changes?
- How do I customize the display label shown for this vector inspector?

## Not here
- The definition of the vector types (Vector4, Vector3, Vector2): defined in `omega-game-engine`.
- The implementation of the gizmo visualization: handled by `EditorVectorGizmoComponent` ([./component/vector-gizmo.md](/src/editor/inspectors/controls/vector-inspector/component/vector-gizmo.md)).
- The logic for toggling inspector panels: handled by `InpectorTogglePanel` ([editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md](/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md)).

## How it works
### Initializing the Inspector
1. The `VectorInspector` component initializes with default states: `collapsed` is true, `isGizmoMode` and `showGizmo` are false.
2. It receives the target vector via the `@Input() vector` property.
3. It renders its template, which utilizes `TextInputInspector`, `EditorVectorGizmoComponent`, `Icon`, and `InpectorTogglePanel`.

### Handling Gizmo Changes
1. A user interacts with the gizmo, triggering `onGizmoChanged($event)`.
2. The component checks if `$event.value` is an `Event`; if so, it exits.
3. The component updates the internal vector state: `this.vector.vector[$event.index] = $event.value`.
4. The component emits the new vector state via `vectorChanged.emit(this.vector)`.

### Handling Text Input Changes
1. A user modifies a text input field, triggering `onVectorChanged(index, value)`.
2. The component checks if `value` is an `Event`; if so, it exits.
3. The component sanitizes and updates the internal vector state: `this.vector.vector[index] = +(+value).toFixed(3)`.
4. The component emits the new vector state via `vectorChanged.emit(this.vector)`.

## Changing it
### Changing the default vector keys
1. Modify the `@Input() vectorKeys` property definition in `VectorInspector`.
2. Ensure any consuming components that rely on the default `['x', 'y', 'z', 'w']` are updated to pass the new array.

### Altering the vector update precision
1. Modify the `toFixed(3)` call within `onVectorChanged`.
2. If precision changes, ensure any downstream systems consuming `vectorChanged` are prepared for the new floating-point representation.

## Contracts & pitfalls
- The input `vector` must conform to `Vector4 | Vector3 | Vector2` from `omega-game-engine`.
- Both `onGizmoChanged` and `onVectorChanged` explicitly guard against inputs that are instances of `Event`.
- `onVectorChanged` enforces a specific rounding behavior (`toFixed(3)`) on user input values.
- The component relies on the `vector` object having a mutable structure accessible via `this.vector.vector`.

## Configuration
No configuration.
