# TerrainInspector (`src/editor/inspectors/terrain-inspector/terrain-inspector.ts`)

This component serves as the shell for the terrain inspector, managing the tab bar and providing a scoped state service to delegate domain-specific inspection to its child tabs.

## Look here to
- How do I pass the `TerrainBehaviour` object into the inspector?
- Where is the state initialized for the terrain inspector?
- Which tabs are available in the terrain inspector bar?
- How is the inspector cleaned up when it is destroyed?

## Not here
- The implementation details of individual terrain tabs (e.g., `TerrainCavesTab` or `TerrainLayersTab`) are in their respective components.
- The definition of `TerrainBehaviour` is external to this file.
- The logic for the toggle panel is in [editor/components/inpector-toggle-panel/inpector-toggle-panel.md](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md).

## How it works
### Initialization Flow
1. The `TerrainInspector` component receives the `terrain` object via the `@Input() terrain`.
2. In `ngOnInit`, `this.state.init(this.terrain, () => this.cdr.detectChanges())` is called, initializing the `TerrainInspectorStateService` with the terrain object and scheduling a change detection cycle upon completion.
3. The component renders its template, which uses the `InpectorTogglePanel` and various specialized tabs based on the `tabs` array.
4. In `ngOnDestroy`, `this.state.destroy()` is called to clean up the state service.

### Tab Rendering Flow
1. The component defines a static `tabs` array listing available inspection modes (sculpt, paint, layers, etc.).
2. The template uses this array to render the appropriate tab components, which are listed in the `imports` array.

## Changing it
### Adding a new terrain inspection tab
1. Define the new tab component (e.g., `NewTabComponent`).
2. Add the new tab component to the `imports` array of `TerrainInspector`.
3. Add a new entry to the `tabs` array in `TerrainInspector` with the appropriate `id` and `labelKey`.
4. Ensure the new tab component interacts correctly with the `TerrainInspectorStateService`.

## Contracts & pitfalls
- The `terrain` input must be a valid `TerrainBehaviour` object for `ngOnInit` to initialize state correctly.
- The `TerrainInspectorStateService` must be correctly initialized and destroyed via `ngOnInit` and `ngOnDestroy` respectively.
- The `ChangeDetectionStrategy.Eager` is set, meaning state changes within the service will trigger change detection automatically, but manual calls via `cdr.detectChanges()` are used during initialization.

## Configuration
No configuration.
