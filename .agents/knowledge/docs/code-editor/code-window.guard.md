# Code Window Guard (`code-editor/code-window.guard.ts`)

This file implements a guard that prevents navigation to the code editor view if another window of the same type is already focused.

## Look here to
- enforce that only one code editor window can be active at a time
- check if the code editor window is currently focused before allowing navigation
- understand the `CODE_WINDOW_KIND` constant usage

## Not here
- the definition of the `WindowService` logic ([editor/shell/window/window.service.md]).
- the definition of the window types ([editor/shell/window/window.md]).

## How it works
### Guard execution flow
1. The `codeWindowGuard` function is executed during route activation.
2. It injects `WindowService`.
3. It calls `inject(WindowService).focusKind(CODE_WINDOW_KIND)`.
4. If `focusKind` returns true (meaning the code editor is focused), the guard returns false, blocking navigation. Otherwise, it returns true, allowing navigation.

## Changing it
### Changing the window type checked
1. Modify the `CODE_WINDOW_KIND` constant in this file to a new string identifier.
2. Ensure that the `WindowService` is updated to recognize and handle this new kind.

## Contracts & pitfalls
- The guard relies on `WindowService.focusKind()` accurately reporting the focused window type.
- If `WindowService` is unavailable or fails to inject, the guard's behavior is undefined by this file.

## Configuration
No configuration.
