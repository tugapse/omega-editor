# Editor (`src/editor/editor.ts`)

This component orchestrates the entire editor UI, managing scene loading, rendering, user interactions, and state persistence for the editor application.

## Look here to
- How do I initiate the loading of a scene or prefab based on route parameters?
- Where is the logic to handle scene saving to the API or saving a prefab?
- How do I modify the editor behaviors like grid drawing or gizmo updates?
- What triggers the reloading of scripts after exiting the code editor view?
- How is the editor view state (camera position) saved and restored across sessions?
- Where can I hook into frame rendering for things like thumbnail capture?

## Not here
- The core scene data structure: defined in `omega-game-engine`.
- Asset loading and retrieval: handled by `AssetService` ([app/api/services/asset.service.md]).
- Project lifecycle management: handled by `ProjectService` ([app/api/services/project.service.md]).
- UI component definitions (e.g., TopBar, Workspace): defined in their respective modules.

## How it works
### Initialization and Scene Loading
1. The component initializes, sets up event subscriptions via `subscribeEvents()`, and registers itself with `EditorHostService`.
2. In `ngAfterViewInit()`, it reads `project` and `scene` IDs from the route.
3. If IDs exist, it sets the active project via `editorState.setActiveProject()`, arms the `SceneLoadWatchdog`, and calls `editorService.reloadEngineRuntime()`.
4. Upon engine reload, `handleEngineReloaded()` fetches the scene content via `assetService.getTextAssetContent()`.
5. If the content is a prefab, `openPrefabMode()` is called; otherwise, `SceneManager.loadScene()` is executed.
6. On successful scene load, `loadWatchdog.disarm()` is called, and `afterSceneLoaded()` runs to restore view and refresh prefab links.

### Scene Playback Flow
1. When entering game view, `onScenePlay()` is called, setting `this.playing = true` and transitioning the view mode.
2. `ScenePhysics.start(scene)` initializes the physics world.
3. `hostGameScenes()` sets up `PlaySceneHost` to allow game scripts to change scenes while playing.
4. When the game stops, `onSceneStop()` is called, which saves the current state (`this.sceneState = SceneManager.creatSceneSnapshot(scene)`), destroys the current scene, and attempts to reload the scene from this snapshot.

### Saving State
1. The `onSaveKey` listener triggers `saveSceneToApi()` on Ctrl+S.
2. `saveSceneToApi()` checks if the editor is playing; if not, it serializes the scene, stores the current editor view state using `EditorViews.store()`, and calls `assetService.saveSceneAsset()`.

### View Restoration
1. `onBeforeUnload()` calls `rememberView()` to save the current camera state to session storage.
2. `ngAfterViewInit()` checks for saved state or proceeds with loading.
3. `afterSceneLoaded()` attempts to restore the view using `EditorViews.newer()` based on saved data.

## Changing it
### Modifying Scene Loading Logic
1. Change the logic within `handleEngineReloaded()` to alter how `SceneManager.loadScene` is called or how `Json.parse` is handled.
2. If changing prefab detection, update the check against `Prefabs.isData(sceneData)` in `handleEngineReloaded()`.
3. Ensure `openPrefabMode()` is called correctly if the data structure changes, as it relies on `DefaultScene.create()`.

### Implementing Custom Editor Behaviors
1. To add a new visual tool, instantiate it in `createEditorBehaviours()` (e.g., `new MyNewBehaviour(this.gl)`).
2. Attach it to the scene in `addEditorBehaviours()` (e.g., `this.myNewBehaviour.parent = this.scene`).
3. Update the rendering/update loops in `onRenderFrame()` or `onUpdateFrame()` to call the new behavior's methods.

### Customizing Save/Load Behavior
1. To change what data is saved, modify the serialization within `saveSceneToApi()` or `currentPrefabData()`.
2. To change recovery behavior, modify `loadFromStorage()` or the logic in `ngAfterViewInit()` to check for alternative storage sources.

## Contracts & pitfalls
- The component relies heavily on `EditorService` ([editor/core/editor.service.md]) to manage the active scene and view modes; changes here require corresponding updates in this component.
- The `SceneLoadWatchdog` ([editor/core/scene-load-watchdog.md]) enforces a 60-second load timeout; bypassing this requires modifying `SCENE_LOAD_TIMEOUT_MS`.
- When exiting prefab mode (`leavePrefabMode`), the navigation logic depends on `Editor.lastScene()` ([editor/editor.ts]) and `AppUrl` ([app/app-url.md]) to correctly route back.
- `onSceneStop()` relies on `this.sceneState` being correctly populated during `onScenePlay()` for successful state restoration.
- The `onViewportDrop` relies on `AssetPlacementService.isPlaceable()` ([editor/assets/explorer/asset-placement.service.md]) to validate dropped assets.

## Configuration
No configuration.
