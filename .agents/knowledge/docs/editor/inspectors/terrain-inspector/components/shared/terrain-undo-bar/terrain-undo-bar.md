# TerrainUndoBar (`editor/inspectors/terrain-inspector/components/shared/terrain-undo-bar/terrain-undo-bar.ts`)

This component provides a shared undo/redo action bar for terrain inspection, allowing for projected content for tab-specific actions.

## Look here to
- How to bind the `canUndo` and `canRedo` states to control the bar's visibility/state.
- Where to emit the `undo` or `redo` events from the bar.
- How to use the `editor-terrain-undo-bar` selector in another component template.

## Not here
- The specific logic for determining if undo/redo is possible (this component only receives the state).
- The implementation details of the terrain inspection logic itself.

## How it works
### Component Initialization
1. The `TerrainUndoBar` component initializes, exposing the `tr` utility function from `../../../terrain-inspector.utils`.
2. It waits for external inputs (`canUndo`, `canRedo`) and emits events (`undo`, `redo`) when triggered by the template.

## Changing it
### Modifying Input/Output Contracts
1. Change the required boolean inputs (`canUndo`, `canRedo`) if the state representation needs to change.
2. Modify the `undo` or `redo` event emitters if the payload they carry needs to change (currently they emit `void`).

## Contracts & pitfalls
- The component relies on external components setting `canUndo` and `canRedo` correctly based on the current state.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning inputs must be provided correctly for the template to update.

## Configuration
No configuration.
