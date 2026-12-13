# TerrainInspectorStateService Spec (`editor/inspectors/terrain-inspector/terrain-inspector.state.spec.ts`)

This file contains unit tests for `TerrainInspectorStateService`, verifying its state management logic when interacting with `EditorService` and a mock `TerrainBehaviour`.

## Look here to
- verify how `TerrainInspectorStateService` publishes and clears active tool state on `EditorService`
- confirm that setting the tab to 'chunks' automatically activates the 'chunks' tool
- test the persistence and restoration of inspector memory across different instances of `TerrainInspectorStateService`
- understand the setup required to instantiate `TerrainInspectorStateService` using `TestBed.runInInjectionContext`

## Not here
- The implementation details of `TerrainInspectorStateService` itself (covered by the service definition).
- The definition of `TerrainBehaviour` (mocked here).
- The implementation of `EditorResourceLoader` (mocked via `useValue: null`).

## How it works
### Test Setup Flow
1. `TestBed.configureTestingModule` is called, mocking `EditorResourceLoader` to `null`.
2. A mock `editorService` object is created, containing `BehaviorSubject` and `EventEmitter` instances.
3. A mock `terrain` object implementing `TerrainBehaviour` is created via `makeMockTerrain()`.
4. `createState` is called to instantiate `TerrainInspectorStateService` within an injection context using the mock `editorService`.
5. `state.init(terrain, () => {})` is called to initialize the service with the terrain data.
6. `afterEach` ensures `state.destroy()` is called to clean up resources.

### Tool State Publication Flow
1. `state.setTool('raise')` is called, which updates the `editorService.terrainTool` BehaviorSubject.
2. Subsequent calls to `state.setTool('raise')` result in `editorService.terrainTool.value` being set to `null`.

### Tab Switching Flow
1. `state.setTab('chunks')` is called.
2. The service updates its internal `state.tab` to 'chunks' and automatically sets `state.tool` to 'chunks', which is reflected in `editorService.terrainTool`.

### Persistence Flow
1. State is set (`setTab`, `setBrushValue`, `setFolded`) on the first instance (`state`).
2. The first instance is destroyed (`state.destroy()`).
3. A new instance (`restored`) is created and initialized (`restored.init(...)`).
4. The restored instance is verified against the previous state values.

## Changing it
### Modifying Tool State Behavior
1. Change the logic within `state.setTool()` in `TerrainInspectorStateService` (not in this spec file).
2. Update the assertions in `it('publishes and clears active tool state on EditorService', ...)` to match the new expected behavior of `editorService.terrainTool`.

### Changing Initial State on Tab Switch
1. Modify the logic in `state.setTab()` in `TerrainInspectorStateService`.
2. Update the assertions in `it('activates chunks tool automatically when switching to chunks tab', ...)` to reflect the new default tool associated with the target tab.

## Contracts & pitfalls
- The service relies on `EditorService` providing a `BehaviorSubject<unknown>` for `terrainTool` to observe tool changes.
- State persistence relies on the `destroy()` and subsequent `init()` sequence correctly re-establishing the state from the service's internal mechanism.
- `TestBed` setup requires providing `EditorResourceLoader` with `useValue: null` because texture loading is not tested here.

## Configuration
No configuration.
