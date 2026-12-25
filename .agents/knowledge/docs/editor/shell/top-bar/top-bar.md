# TopBar (`src/editor/shell/top-bar/top-bar.ts`)

This component renders the main toolbar at the top of the editor interface, providing controls for scene playback, navigation, and view settings.

## Look here to
- How to trigger scene playback, pause, or stop using the `TopBar`?
- Where is the logic to navigate to the code editor located?
- How can I modify the component's behavior based on the current `scene` or `isEditorPaused` state?
- Which services are injected to manage editor state and exit procedures?

## Not here
- The definition of `Scene` object: defined in `omega-game-engine`.
- The implementation details of theme or language selection: handled by `ThemeSelector` and `LanguageSelector`.
- The logic for toggling fullscreen: handled via the `toggleFullscreen` output event.

## How it works
### Initialization and State Access
1. The `TopBar` component initializes by injecting `EditorExitService` and `CodeNavigation` using `inject()`.
2. It receives the current `Scene` via the `@Input() scene` property.
3. It accesses global editor state via the injected `EditorStateService` instance (`this.editorState`).

### Playback Control Flow
1. Calling `onPlay()` invokes `this.editorService.requestScenePlay(this.scene)` to start playback.
2. Calling `onPause()` invokes `this.editorService.requestScenePause(this.scene)` to pause playback.
3. Calling `onStop()` invokes `this.editorService.requestSceneStop(this.scene)` to stop playback.

### Code Editor Navigation Flow
1. Calling `onCodeEditor()` calls `this.codeNavigation.open()` to navigate to the code editor view.

## Changing it
### Modifying Playback Behavior
1. Change the logic within `onPlay()`, `onPause()`, or `onStop()` to interact with a different service or modify the scene object before calling the respective `editorService` method.
2. Ensure the `scene` input property is correctly populated before calling these methods.

### Changing Navigation Target
1. Modify `onCodeEditor()` to call a different navigation method on `this.codeNavigation` if the destination needs to change.

## Contracts & pitfalls
- The `scene` input must be a valid `Scene` object from `omega-game-engine` for playback methods to function correctly.
- The component relies on `EditorService` to handle the actual state changes for playback commands.
- The component uses `ChangeDetectionStrategy.Eager`, meaning state changes from inputs or injected services will be immediately reflected.

## Configuration
No configuration.
