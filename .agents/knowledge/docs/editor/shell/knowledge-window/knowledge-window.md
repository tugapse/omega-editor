# KnowledgeWindow (`editor/shell/knowledge-window/knowledge-window.ts`)

This component renders the engine's Knowledge viewer by embedding a specific documentation page within the editor shell.

## Look here to
- How to launch the Knowledge Window from another part of the application
- What the default URL for the Knowledge Window is
- How to customize the title or icon when opening the Knowledge Window
- How to change the embedded page component used inside the window

## Not here
- The implementation details of the `WindowService` ([editor/shell/window/window.service.md]).
- The specific content of the knowledge documentation site (it is hardcoded to a URL).
- The translation keys used for the window title (defined in [i18n/i18n.md]).

## How it works
### Opening the Knowledge Window
1. The static method `KnowledgeWindow.open` is called, requiring an instance of `WindowService`.
2. `windows.openOnce` is invoked, passing configuration specifying the `KnowledgeWindow` component, the kind 'knowledge', the localized title, an icon name, and an empty footer.

## Changing it
### Changing the Knowledge Window URL
1. Modify the `page` property within `KnowledgeWindow` to point to a different documentation URL.

### Changing the Window Opening Mechanism
1. Modify the call to `windows.openOnce` within `KnowledgeWindow.open` to alter the parameters passed to the window service.

## Contracts & pitfalls
- The component relies on the `WindowService` to handle the actual window presentation logic.
- The `page` property is hardcoded to a specific external URL (`https://tugapse.github.io/omega-game-engine/knowledge/`).
- The component uses `ChangeDetectionStrategy.OnPush`, meaning external state changes must be managed explicitly to trigger updates.

## Configuration
No configuration.
