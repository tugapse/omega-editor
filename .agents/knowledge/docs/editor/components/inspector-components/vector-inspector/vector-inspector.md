# VectorInspector (`editor/components/inspector-components/vector-inspector/vector-inspector.ts`)

This component displays and allows editing of vector values (Vector4, Vector3, or Vector2) within the editor's inspector panel, supporting both direct input and gizmo manipulation.

## Look here to
- change how the vector values are updated when the gizmo is interacted with
- modify the input properties like `vectorKeys` or `scale` for the inspector
- adjust the change detection strategy for this component
- implement a different default label for the vector inspector
- change the formatting applied when a vector value is updated via text input

## Not here
- The definition of `Vector4`, `Vector3`, or `Vector2` types: defined in `omega-game-engine`.
- The implementation of the icon component: located in [app/components/icon/icon.md](/app/components/icon/icon.md).
- The logic for toggling panels: handled by [editor/components/inpector-toggle-panel/inpector-toggle-panel.md](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md).
- Internationalization string lookups: managed by [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initialization and Input Binding
1. The component initializes with default states (`collapsed: true`) and receives vector data, keys, and scale via `@Input()` properties.
2. The component renders its template, utilizing `TextInputInspector`, `EditorVectorGizmoComponent`, `Icon`, and `InpectorTogglePanel`.

### Gizmo Interaction Flow
1. When `onGizmoChanged` is called from the gizmo component, it checks if the event value is an `Event`.
2. If valid, it updates the corresponding element in `this.vector.vector` using the index provided in the event.
3. It emits the updated vector via `this.vectorChanged`.

### Text Input Interaction Flow
1. When `onVectorChanged` is called from a text input, it checks if the value is an `Event`.
2. If valid, it parses the input value, rounds it to three decimal places using `toFixed(3)`, and updates the corresponding element in `this.vector.vector`.
3. It emits the updated vector via `this.vectorChanged`.

## Changing it
### Changing Vector Update Logic
1. Modify the logic inside `onGizmoChanged` to handle different event types or perform different transformations on `$event.value`.
2. If the input type changes, ensure the type guard `if ($event.value instanceof Event) return;` is updated or removed.
3. Update the corresponding component consuming `vectorChanged` if the emitted type changes.

### Modifying Input Properties
1. Change the default value of `scale` or `vectorKeys` in the component definition.
2. If the default label needs changing, modify the usage of `tr('label.no_title')` or provide a new default string.

## Contracts & pitfalls
- The `vector` input must contain an object structure that supports indexed assignment (`this.vector.vector[index] = ...`).
- Both `onGizmoChanged` and `onVectorChanged` explicitly guard against receiving `Event` objects; inputs must be primitive values or objects containing primitives.
- Updates are immediately emitted via `vectorChanged`, meaning any consumer relying on stale data must handle asynchronous updates.
- The text input handler enforces rounding to three decimal places (`toFixed(3)`), which is a hard constraint on input precision.

## Configuration
No configuration.
