# TerrainInspector (`src/editor/terrain/inspector/terrain-inspector.ts`)

This component acts as the shell for terrain inspection, managing the tab bar and hosting domain-specific state services for various terrain properties.

## Look here to
- How to initialize the `TerrainInspectorStateService` with the current `TerrainBehaviour` object.
- Where to define or modify the list of available inspection tabs (`tabs`).
- How to ensure state cleanup when the component is destroyed (`ngOnDestroy`).
- Which components are responsible for specific terrain domains (e.g., caves, layers).

## Not here
- The implementation details of individual tab components (e.g., `TerrainCavesTab`).
- The definition of the `TerrainBehaviour` object itself.
- The logic for the state management within `TerrainInspectorStateService` or `ReliefRecipeState`.

## How it works
### Component Initialization Flow
1. The `TerrainInspector` component is instantiated, receiving `TerrainInspectorStateService` and `ChangeDetectorRef`.
2. In `ngOnInit`, `this.state.init(this.terrain, () => this.cdr.detectChanges())` is called, initializing the state service using the input `terrain` object and scheduling a change detection cycle upon completion.
3. The component renders its template, which uses `InpectorTogglePanel` and various tab components, leveraging the provided `TerrainInspectorStateService` and `ReliefRecipeState` providers.
4. In `ngOnDestroy`, `this.state.destroy()` is called to clean up the state service.

## Changing it
### Adding a new terrain inspection tab
1. Add the new tab component to the `imports` array in the `@Component` decorator.
2. Add a new entry to the `tabs` array, specifying its `id` (a `TerrainTab`) and `labelKey`.
3. Ensure the new tab component is registered/used within the `terrain-inspector.html` template.

## Contracts & pitfalls
- The `terrain` input must be a valid `TerrainBehaviour` object for `ngOnInit` to initialize the state correctly.
- The component relies on `TerrainInspectorStateService` and `ReliefRecipeState` being provided in the component's providers array.
- State cleanup is mandatory via `ngOnDestroy` calling `this.state.destroy()`.

## Configuration
No configuration.
