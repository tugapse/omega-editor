# TerrainInspectorStateService Spec (`editor/terrain/inspector/terrain-inspector.state.spec.ts`)

This file contains unit tests verifying the functionality of `TerrainInspectorStateService`, specifically how it manages state persistence, tool activation, and interaction with the `EditorService`.

## Look here to
- verify that setting or clearing the active tool updates the `EditorService`'s `terrainTool` subject
- check if switching the inspector tab automatically sets the active tool to match the tab name
- confirm that the inspector state (tab, brush values, fold status) is correctly saved and restored across service lifecycle events
- understand the setup required to instantiate `TerrainInspectorStateService` for testing

## Not here
- Implementation details of `TerrainInspectorStateService` itself (covered in its primary documentation)
- How `EditorResourceLoader` handles asset loading ([editor/assets/editor-resource-loader.service.md](/editor/assets/editor-resource-loader.service.md))
- The core logic of the `EditorService` ([editor/core/editor.service.md](/editor/core/editor.service.md))

## How it works
### Testing TerrainInspectorStateService
1. Setup: `TestBed.configureTestingModule` is called, mocking `EditorResourceLoader` to prevent asset loading.
2. Initialization: Mock dependencies (`editorService`) are created, and `TerrainInspectorStateService` is instantiated using `createState`.
3. Execution: `state.init(terrain, () => {})` is called to initialize the service with a mock terrain object.
4. Verification: Specific `it` blocks execute methods like `state.setTool()` or `state.setTab()` and assert the resulting state or the state reflected in the mocked `editorService.terrainTool`.
5. Cleanup: `state.destroy()` is called in `afterEach` to clean up resources.

## Changing it
### Modifying Tool State Publishing
1. Locate the test case `it('publishes and clears active tool state on EditorService')`.
2. Adjust the expected behavior in the assertions to match the desired state change in `editorService.terrainTool`.
3. Ensure the mock `editorService` structure accurately reflects the expected data flow.

### Testing State Persistence
1. Locate the test case `it('persists and restores inspector memory per terrain instance')`.
2. Modify the initial state setting calls (`state.setTab`, `state.setBrushValue`, etc.) to test a different set of initial conditions.
3. Verify that the restored instance (`restored`) correctly reflects these modified initial states.

## Contracts & pitfalls
- The tests rely on mocking `EditorResourceLoader` by providing `null` as the useValue, meaning no actual resource loading logic is tested here.
- State persistence relies on the `state.destroy()` and subsequent recreation (`createState`) cycle functioning correctly.
- The test assumes that `editorService.terrainTool` will contain an object `{ tool: string } | null` when checked.

## Configuration
No configuration.
