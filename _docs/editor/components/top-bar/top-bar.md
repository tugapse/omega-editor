## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **TopBar** | [src/editor/components/top-bar/top-bar.ts](/src/editor/components/top-bar/top-bar.ts) |

The `TopBar` component is responsible for providing the primary control panel interface for the editor application. It aggregates essential controls, such as play/pause/stop functionality, asset viewing toggles, and user authentication status, allowing the user to manage the active scene and editor state.

This component acts as a high-level UI controller within the application's presentation layer. It interacts heavily with several services, including [EditorService](/src/editor/services/editor.service.md) to manipulate the scene, [EditorStateService](/src/editor/services/editor-state.service.md) to change the central view, and [AuthService](/src/app/api/services/auth.service.md) and [UserService](/src/app/api/services/user.service.md) to manage user sessions.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TopBar` | Class | Manages the editor's top-level controls and state presentation. |
| `scene` | Input | The `Scene` object currently being edited. |
| `isEditorPaused` | Input | Boolean indicating if the editor is currently paused. |
| `toggleFullscreen` | Output | Event emitter triggered to toggle fullscreen mode. |
| `user` | Property | Stores the authenticated `UserResponse` object. |

## 3. Implementation Details & Side Effects
- **Core Logic:** On initialization (`ngOnInit`), the component checks the authentication status via `isLoggedIn()`. If logged in, it subscribes to `userService.getMe()` to populate the local `user` state. Methods like `showAssets()` and `onCodeEditor()` directly call methods on `EditorStateService` to change the application's focus view.
- **Side Effects:** The component interacts with the network via `userService.getMe()` and `authService.logout()`. It mutates external state by calling methods on `EditorService` (e.g., `requestScenePlay`) and by emitting events on `SceneTreeService`.
- **Error Handling:** The `onLogout()` method handles the asynchronous logout process via subscription, updating the local `user` state and navigating the router upon successful logout.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/router`
- **Internal:** [EditorService](/src/editor/services/editor.service.md), [Scene](/omega-game-engine), [Icon](/src/app/components/icon/icon.md), [Router](/src/app/router.md), [GizmoMode](/src/editor/behaviours/scene-editor/gizmo-mode.enum.md), [TransformSpace](/src/editor/behaviours/scene-editor/transform-space.enum.md), [EditorStateService](/src/editor/services/editor-state.service.md), [AuthService](/src/app/api/services/auth.service.md), [UserService](/src/app/api/services/user.service.md), [UserResponse](/src/app/api/models/omega-api.models.md), [SceneTreeService](/src/editor/services/scene-tree.service.md), [ThemeSelector](/src/theme-selector/theme-selector.md)