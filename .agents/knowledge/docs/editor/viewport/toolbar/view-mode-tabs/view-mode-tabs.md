# ViewModeTabs (`editor/viewport/toolbar/view-mode-tabs/view-mode-tabs.ts`)

This component displays the view mode tabs in the toolbar, reflecting the current state managed by the EditorService.

## Look here to
- How do I display the current view mode tabs based on the editor's state?
- Where is the translation string for 'editor.view_mode_tabs' initialized?
- How is the component configured to react to changes in the editor's view mode?

## Not here
- The core logic for managing the editor's view mode: see [editor/core/editor.service.md](/editor/core/editor.service.md).
- The translation function definition: see [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initialization and Rendering
1. The `ViewModeTabs` component is instantiated, injecting the `EditorService`.
2. It accesses the current view mode via `this.editor.viewMode`.
3. The component renders its UI using the template defined in `view-mode-tabs.html`, utilizing the localized strings provided by `this.tr`.

## Changing it
### Modifying View Mode Display Logic
1. Update the component's template (`view-mode-tabs.html`) to reflect new view modes.
2. If the logic for determining which tabs to show depends on editor state, ensure the dependency on `this.editor.viewMode` is correct.
3. No other files must change unless the underlying structure of `EditorService` changes.

## Contracts & pitfalls
- The component relies on `EditorService` exposing a `viewMode` property that accurately reflects the current state.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning it will only re-render if its inputs change or if an event triggers change detection.

## Configuration
No configuration.
