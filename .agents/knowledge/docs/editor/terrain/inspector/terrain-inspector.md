# TerrainInspector (`src/editor/terrain/inspector/terrain-inspector.ts`)

This component acts as the shell for the terrain inspector, managing the tab navigation and providing scoped state services for the various terrain inspection domains.

## Look here to
- How do I change which tabs are available in the terrain inspector?
- Where should I initialize the state service with the current terrain object?
- How do I ensure the state service is cleaned up when the inspector is removed?
- Which components are responsible for rendering the specific terrain data views (e.g., caves, layers)?

## Not here
- The specific logic for how terrain data is managed within the state service ([editor/terrain/inspector/terrain-inspector.state.md]).
- The implementation details of the panel folding behavior ([editor/inspectors/behaviour-panel/panel-folds.service.md]).
- The rendering logic for individual tabs (e.g., [src/editor/components/caves-tab/terrain-caves-tab.ts](/src/editor/components/caves-tab/terrain-caves-tab.md)).

## How it works
### Initialization Flow
1. The `TerrainInspector` component receives a `TerrainBehaviour` object via the `@Input() terrain`.
2. Upon `ngOnInit`, the `state.init(this.terrain, ...)` method is called, passing the terrain object to initialize the `TerrainInspectorStateService`.
3. The component's change detector is manually triggered via `cdr.detectChanges()` after state initialization.
4. Upon `ngOnDestroy`, `state.destroy()` is called to clean up the state service.

## Changing it
### Adding a new terrain inspection tab
1. Define the new tab component and its corresponding state logic.
2. Add a new entry to the `tabs` array in `TerrainInspector` with the correct `TerrainTab` ID and label key.
3. Import the new tab component into the `@Component` imports array.
4. Ensure the new tab component is registered within the overall editor structure if necessary.

## Contracts & pitfalls
- The `terrain` input must be a valid `TerrainBehaviour` object for `ngOnInit` to initialize the state correctly.
- The `TerrainInspectorStateService` relies on `cdr.detectChanges()` being called after `init` to reflect state changes immediately.
- The `tabs` array defines the fixed set of available inspection domains; modifying this array changes the component's visible structure.

## Configuration
No configuration.
