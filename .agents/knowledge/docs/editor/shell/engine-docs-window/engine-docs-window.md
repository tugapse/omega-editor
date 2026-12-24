# EngineDocsWindow (`editor/shell/engine-docs-window/engine-docs-window.ts`)

This component displays the engine's official documentation by embedding a page from a fixed external URL.

## Look here to
- How to launch the engine documentation window from another part of the application?
- Where is the fixed URL for the engine documentation set?
- How can I change the title or icon used when opening the documentation window?
- What is the mechanism for displaying the embedded documentation page?

## Not here
- The implementation details of the window opening mechanism: handled by [editor/shell/window/window.service.md](/editor/shell/window/window.service.md).
- The translation keys used for the window title: defined in [i18n/i18n.md](/i18n/i18n.md).
- The structure of the embedded page component itself: defined in [../embedded-page/embedded-page.md](/editor/shell/engine-docs-window/embedded-page/embedded-page.md).

## How it works
### Opening the Engine Docs Window
1. Call `EngineDocsWindow.open(windows: WindowService)`.
2. This calls `windows.openOnce` on the provided `WindowService`, passing `EngineDocsWindow` as the component, `'engine-docs'` as the kind, and the translated title (`tr('title.window')`) and icon name (`'fa-book'`).

## Changing it
### Changing the documentation source URL
1. Modify the `page` property within `EngineDocsWindow` to point to the new URL.
2. Ensure the new URL is accessible and correctly formatted for embedding.

### Changing the window title or icon
1. Update the string literal used in `EngineDocsWindow.open()` for the `title` argument.
2. Update the string literal used in `EngineDocsWindow.open()` for the `iconName` argument.

## Contracts & pitfalls
- The component relies on the `WindowService` to handle the actual window instantiation and lifecycle.
- The documentation URL is hardcoded to `https://tugapse.github.io/omega-game-engine/`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning external state changes must trigger manual change detection if the input `page` property were dynamic (though it is currently static).

## Configuration
No configuration.
