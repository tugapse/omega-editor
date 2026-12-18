# TerrainUndoBar (`editor/terrain/inspector/components/shared/terrain-undo-bar/terrain-undo-bar.ts`)

This component provides a standardized UI element for enabling undo and redo functionality within the terrain inspector, allowing for customization of actions via projected content.

## Look here to
- How do I enable or disable the undo/redo buttons based on current state?
- Where do I emit the event when the user clicks the undo action?
- How can I customize the appearance or behavior of the bar using projected content?
- What is the reference to the terrain utility functions (`tr`) used within this component?

## Not here
- The actual logic for performing the undo or redo operations: this component only emits events.
- The definition of terrain labels: this component imports `tr` from `../../../terrain-labels`.

## How it works
### Component Initialization
1. The `TerrainUndoBar` component is instantiated, receiving a reference to terrain utility functions via `protected readonly tr = tr;`.
2. It binds to external state via `@Input() canUndo` and `@Input() canRedo`.
3. It exposes actions via `@Output() undo` and `@Output() redo` event emitters.

## Changing it
### Toggling Undo/Redo State
1. Modify the parent component that uses `<editor-terrain-undo-bar>`.
2. Bind the `canUndo` input to the current undo state variable.
3. Bind the `canRedo` input to the current redo state variable.

## Contracts & pitfalls
- The component relies on external inputs (`canUndo`, `canRedo`) to determine button enablement; if these are not updated correctly, the UI state will be incorrect.
- The component emits `void` events (`undo`, `redo`); consumers must handle the event emission correctly.

## Configuration
No configuration.
