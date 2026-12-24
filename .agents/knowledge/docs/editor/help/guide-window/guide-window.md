# GuideWindow (`editor/help/guide-window/guide-window.ts`)

This component renders the Editor Guide content by embedding a specific page within the application shell.

## Look here to
- change the title displayed for the Editor Guide window
- modify the component's rendering strategy or styling
- inject or access the `EditorGuide` service within this window
- update the embedded page component used inside the window

## Not here
- the logic for fetching or managing guide content: handled by `EditorGuide` ([editor/help/guide-window/guide-window.ts]).
- the definition or behavior of the embedded page component: see [editor/shell/embedded-page/embedded-page.md].
- the translation keys used: managed by `scoped` from `i18n` ([i18n/i18n.md]).

## How it works
### Rendering the Guide Window
1. The `GuideWindow` component initializes, injecting the `EditorGuide` service.
2. It uses the `tr` translation function (scoped to 'help') to retrieve the window title.
3. It renders the `<editor-embedded-page>` component, passing the page content retrieved via `guide.page()` and the translated title.

## Changing it
### Changing the Window Title
1. Modify the string passed to `tr('title.guide')` within the template if the title needs to be hardcoded instead of localized.
2. If localization is preferred, update the key 'title.guide' in the relevant translation files.

### Changing the Embedded Page Component
1. Replace `<editor-embedded-page>` in the template with a different component selector.
2. Ensure the new component accepts the `[page]` and `[title]` inputs matching the expected types.

## Contracts & pitfalls
- The component relies on `EditorGuide` providing a valid page object via `guide.page()`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning manual change detection must be triggered if the input data changes outside of Angular's standard change detection cycle.

## Configuration
No configuration.
