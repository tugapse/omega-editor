# EngineGuideWindow (`editor/shell/engine-guide-window/engine-guide-window.ts`)

This component displays the engine's guide documentation within a window, using a predefined URL for the content.

## Look here to
- How to trigger the display of the engine guide window?
- Where is the fixed URL for the engine guide documentation set?
- How to change the window title or icon when opening the guide?

## Not here
- The implementation details of the window service itself ([editor/shell/window/window.service.md]).
- The structure or content of the embedded page ([../embedded-page/embedded-page.md]).
- Internationalization strings used for the title ([i18n/i18n.md]).

## How it works
### Opening the Engine Guide Window
1. Call `EngineGuideWindow.open(windows)` which requires an instance of `WindowService`.
2. Inside `open`, `windows.openOnce` is called, passing `EngineGuideWindow` as the component, `'engine-guide'` as the kind, and using `tr('title.window')` for the title.

## Changing it
### Changing the Guide URL
1. Modify the `page` property within `EngineGuideWindow` to point to the desired URL.

### Changing the Window Appearance
1. Modify the call to `windows.openOnce` within `EngineGuideWindow.open` to change the `title` or `iconName`.

## Contracts & pitfalls
- The component relies on the `WindowService` being correctly instantiated and passed to `EngineGuideWindow.open`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning manual change detection might be necessary if inputs change unexpectedly.
- The guide URL is hardcoded to 'https://tugapse.github.io/omega-game-engine/guide/'.

## Configuration
No configuration.
