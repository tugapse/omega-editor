## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **TopBar** | [src/editor/components/top-bar/top-bar.ts](/src/editor/components/top-bar/top-bar.ts) |

The TopBar component serves as the primary control panel for the editor interface, providing users with high-level access to core editor functionalities such as scene playback controls (Play, Pause, Stop), view switching (Assets, Code), and user session management (Logout). It manages the display state based on inputs like `isEditorPaused` and `fullscreen`.

Architecturally, this component functions as a high-level UI controller within the editor's presentation layer. It orchestrates interactions between various services—such as [EditorService](/src/editor/services/editor.service.md), [EditorStateService](/src/editor/services/editor-state.service.md), and [AuthService](/src/app/api/services/auth.service.md)—to modify the application's state and trigger global actions.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TopBar` | Class | Manages the editor's top-level controls and state synchronization. |
| `scene` | @Input | The active `Scene` object being edited. |
| `isEditorPaused` | @Input | Boolean indicating if the editor playback is paused. |
| `fullscreen` | @Input | Boolean indicating if the editor is currently in fullscreen mode. |
| `toggleFullscreen` | @Output | Emits an event to toggle the fullscreen state. |
| `user` | Property | Holds the currently logged-in user's `UserResponse` data. |
| `showAssets()` | Method | Sets the central view state to "assets" via `EditorStateService`. |
| `isAssetsActive()` | Method | Checks if the current central view state is "assets". |
| `onPlay()` | Method | Requests the scene to begin playing using `EditorService`. |
| `onPause()` | Method | Requests the scene to pause using `EditorService`. |
| `onStop()` | Method | Requests the scene to stop using `EditorService`. |
| `onCodeEditor()` | Method | Sets the central view state to "code" via `EditorStateService`. |
| `isLoggedIn()` | Method | Checks the authentication status using `AuthService`. |
| `onLogout()` | Method | Logs the user out via `AuthService` and redirects to `/login`. |
| `inspectCamera()` | Method | Emits the editor's camera entity to the `SceneTreeService`'s selection event. |
| `goHome()` | Method | Navigates the router to the "/home" route. |

## 3. Implementation Details & Side Effects
- **Core Logic:** Initialization (`ngOnInit`) checks authentication status and fetches user details if logged in. Methods like `onPlay`, `onPause`, and `onStop` delegate control flow to the `EditorService` based on the provided `Scene` instance. State changes are managed by calling setters on `EditorStateService`.
- **Side Effects:** Interacts with the network via `UserService.getMe()` and `AuthService.logout()`. Mutates external state by calling `this.router.navigate()` upon logout.
- **Error Handling:** The `onLogout` method handles the asynchronous nature of the logout subscription, updating the local `user` state upon successful completion.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/router`
- **Internal:** [EditorService](/src/editor/services/editor.service.md), [Scene](/omega-game-engine.md), [Icon](/src/app/components/icon/icon.md), [Router](/src/app/router.md), [GizmoMode](/src/editor/behaviours/scene-editor/gizmo-mode.enum.md), [TransformSpace](/src/editor/behaviours/scene-editor/transform-space.enum.md), [EditorStateService](/src/editor/services/editor-state.service.md), [AuthService](/src/app/api/services/auth.service.md), [UserService](/src/app/api/services/user.service.md), [UserResponse](/src/app/api/models/omega-api.models.md), [SceneTreeService](/src/editor/services/scene-tree.service.md), [ThemeSelector](/src/theme-selector/theme-selector.md), [ViewportToolbar](/src/viewport-toolbar/viewport-toolbar.md)