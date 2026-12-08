## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TopBar | [editor/components/top-bar/top-bar.ts](/editor/components/top-bar/top-bar.ts) |

This component serves as the primary control bar for the editor interface, providing users with immediate access to core application functionalities such as scene playback controls (Play, Pause, Stop), navigation between editor views (Assets, Code), and user session management. Its main responsibility is to aggregate high-level controls and manage the state transitions of the editor environment based on user interaction.

It functions as a top-level controller component within the editor architecture. It interacts heavily with various services to manage the application state, including [EditorService](/editor/services/editor.service.md) for scene manipulation, [EditorStateService](/editor/services/editor-state.service.md) for view switching, and [AuthService](/app/api/services/auth.service.md) and [UserService](/app/api/services/user.service.md) for user authentication status.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TopBar` | Class | Manages the editor's top-level controls and state presentation. |
| `scene` | Input | The active `Scene` object being edited. |
| `isEditorPaused` | Input | Boolean indicating if the editor simulation is currently paused. |
| `fullscreen` | Input | Boolean indicating if the editor is currently in fullscreen mode. |
| `toggleFullscreen` | Output | Emits an event when the fullscreen state is toggled. |
| `user` | Property | Holds the currently logged-in user's data, typed as `UserResponse`. |
| `showAssets()` | Method | Sets the central editor view to the "assets" panel. |
| `isAssetsActive()` | Method | Checks if the current central editor view is "assets". |
| `onPlay()` | Method | Requests the editor service to start playing the current scene. |
| `onPause()` | Method | Requests the editor service to pause the current scene. |
| `onStop()` | Method | Requests the editor service to stop the current scene playback. |
| `onCodeEditor()` | Method | Sets the central editor view to the "code" panel. |
| `isLoggedIn()` | Method | Checks the authentication service to determine if a user is logged in. |
| `onLogout()` | Method | Executes the logout sequence via `AuthService` and redirects to the login page. |
| `inspectCamera()` | Method | Emits an event via `SceneTreeService` to select the editor's camera entity. |
| `goHome()` | Method | Navigates the router to the application's home route. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by checking the authentication status and fetching the current user details if logged in. It exposes methods to control the editor's playback state, switch between different editor panels (Assets, Code), and handle user session lifecycle events like logging out.
- **Side Effects:** Interacts with the network via `UserService.getMe()` and `AuthService.logout()`. It also triggers state changes in the editor via `EditorStateService.setCentralView()` and emits events through `SceneTreeService.onEntitySelected`.
- **Error Handling:** The `onLogout` method handles the subscription from `authService.logout()`, ensuring the user state is cleared and navigation occurs upon successful logout.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/router`
- **Internal:** [EditorService](/editor/services/editor.service.md), [EditorStateService](/editor/services/editor-state.service.md), [SceneTreeService](/editor/services/scene-tree.service.md), [AuthService](/app/api/services/auth.service.md), [UserService](/app/api/services/user.service.md), [app/api/models/omega-api.models.md](/app/api/models/omega-api.models.md), [app/components/icon/icon.md](/app/components/icon/icon.md), [editor/behaviours/scene-editor/gizmo-mode.enum.md](/editor/behaviours/scene-editor/gizmo-mode.enum.md), [editor/behaviours/scene-editor/transform-space.enum.md](/editor/behaviours/scene-editor/transform-space.enum.md)
