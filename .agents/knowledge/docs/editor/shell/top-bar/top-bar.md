# TopBar (`editor/shell/top-bar/top-bar.ts`)

This component renders the primary toolbar at the top of the editor interface, providing global controls for scene playback, view switching, and display configuration.

## Look here to
- How to trigger scene playback, pause, or stop from the top bar
- Where to change the central view to show the code editor panel
- How to handle the fullscreen toggle event from the top bar
- What inputs (`scene`, `isEditorPaused`, `fullscreen`) control the toolbar's appearance
- How to inject and use `EditorExitService` or `EditorStateService` within this component

## Not here
- The logic for scene playback control is managed by `EditorService` ([editor/core/editor.service.md]).
- The global editor view state is managed by `EditorStateService` ([editor/core/editor-state.service.md]).
- The icon rendering mechanism is defined in `Icon` ([app/components/icon/icon.md]).

## How it works
### Initializing the TopBar
1. The `TopBar` component is instantiated, injecting `EditorService` and `EditorStateService`.
2. It receives the current `Scene` via the `@Input() scene` property.
3. It uses `EditorExitService` via `inject(EditorExitService)` to access exit functionality.

### Controlling Scene Playback
1. Calling `onPlay()` invokes `editorService.requestScenePlay(this.scene)`.
2. Calling `onPause()` invokes `editorService.requestScenePause(this.scene)`.
3. Calling `onStop()` invokes `editorService.requestSceneStop(this.scene)`.

### Switching Editor View
1. Calling `onCodeEditor()` calls `this.editorState.setCentralView("code")` to change the primary view.

## Changing it
### Modifying Scene Playback Behavior
1. Update the implementation of `onPlay()`, `onPause()`, or `onStop()` to call different methods on `editorService`.
2. Ensure the `Scene` object passed via `@Input() scene` is correctly populated before these methods are called.

### Changing the Default View on Load
1. Modify the `onCodeEditor()` method to call `this.editorState.setCentralView()` with a different string identifier if the default view needs to change.

## Contracts & pitfalls
- The `scene` input must always be provided and must conform to the `Scene` type from `omega-game-engine`.
- The `onPlay`, `onPause`, and `onStop` methods rely entirely on `EditorService` to execute state changes; they only request the action.
- The `fullscreen` input defaults to `false` if not provided.

## Configuration
No configuration.
