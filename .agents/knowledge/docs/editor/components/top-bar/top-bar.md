# TopBar (`src/editor/components/top-bar/top-bar.ts`)

This component renders the primary toolbar for the editor interface, managing global state controls like play/pause, user authentication, and view switching.

## Look here to
- change the navigation target when the user clicks the home button
- modify how the user profile is fetched upon component initialization
- control which central view is displayed when the user selects "assets" or "code"
- implement logic for toggling fullscreen mode
- trigger scene playback or stopping via the toolbar controls

## Not here
- The definition of the `Scene` object: defined in `omega-game-engine`.
- The logic for user authentication state: managed by `app/api/services/auth.service.ts`.
- The structure of the user data: defined in `app/api/models/omega-api.models.ts`.
- The specific UI components used within the bar: `ThemeSelector` and `LanguageSelector` are imported but their implementation is elsewhere.

## How it works
### Initialization Flow
1. The `TopBar` component initializes.
2. If `this.authService.isLoggedIn()` returns true, `this.userService.getMe()` is called to fetch the user data, which populates `this.user`.

### Scene Control Flow
1. Calling `onPlay()` invokes `this.editorService.requestScenePlay(this.scene)`.
2. Calling `onPause()` invokes `this.editorService.requestScenePause(this.scene)`.
3. Calling `onStop()` invokes `this.editorService.requestSceneStop(this.scene)`.

### View Switching Flow
1. Calling `showAssets()` calls `this.editorState.setCentralView("assets")`.
2. Calling `onCodeEditor()` calls `this.editorState.setCentralView("code")`.

### Authentication Flow
1. Calling `onLogout()` executes `this.authService.logout()`.
2. Upon successful logout, `this.user` is set to `undefined`, and `this.router.navigate(["/login"])` is called.

## Changing it
### Changing the Home Navigation Target
1. Modify the array passed to `this.router.navigate(["/home"])` within `goHome()`.
2. Ensure the target path is correctly registered in the application's routing configuration.

### Modifying User Data Fetching
1. Adjust the logic inside `ngOnInit()` to conditionally call `this.userService.getMe()` based on `this.authService.isLoggedIn()`.
2. If asynchronous behavior needs changing, modify the subscription handling within `ngOnInit()`.

## Contracts & pitfalls
- The component relies on the input `scene` being a valid `Scene` object from `omega-game-engine`.
- `this.editorState.centralView()` must return one of the expected string values ("assets", "code") for `isAssetsActive()` to behave as expected.
- The `onLogout()` flow assumes `this.authService.logout()` completes successfully before navigating to `/login`.
- The component uses `ChangeDetectionStrategy.Eager`, meaning state changes from services (like `EditorStateService`) will immediately trigger change detection.

## Configuration
No configuration.
