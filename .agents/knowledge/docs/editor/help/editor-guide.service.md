# EditorGuide (`src/editor/help/editor-guide.service.ts`)

This service manages the display and routing of the editor's built-in help guide, opening it either in a dedicated window or a new browser tab.

## Look here to
- How to change the default starting page for the help guide?
- Where is the URL construction logic for the help guide pages located?
- How do I trigger the guide to open in a new browser tab instead of a window?
- What controls the title and icon displayed when the guide window opens?

## Not here
- The structure or content of the help pages themselves (HTML files are referenced via `AppUrl`).
- The implementation details of opening windows or tabs (handled by `WindowService` and `window.open`).
- The translation keys used for the guide title (defined in `i18n/i18n.ts`).

## How it works
### Opening the guide in a dedicated window
1. `EditorGuide.open(page?)` is called.
2. If `page` is provided, `this.page` signal is set using `EditorGuide.url(page)` to determine the target URL.
3. `this.windows.openOnce` is called, instructing the `WindowService` to open the `GuideWindow` component, using the translated title and a specific icon.

### Opening the guide in a new browser tab
1. `EditorGuide.openInTab(page?)` is called.
2. `EditorGuide.url(page)` is used to construct the full URL.
3. `window.open` is called directly with the constructed URL, targeting `_blank` with `noopener`.

## Changing it
### Changing the default help page
1. Modify the `FIRST_PAGE` constant within `EditorGuide`.
2. Update the default value passed to `EditorGuide.url()` if necessary.

### Changing the guide window appearance
1. Modify the arguments passed to `this.windows.openOnce` within `EditorGuide.open()`.
2. Adjust the `title` using the translation function `tr('title.guide')` if the displayed title needs to change.

## Contracts & pitfalls
- The `EditorGuide.url()` static method relies on `AppUrl.to()` and `currentLocale()` from `i18n/i18n.ts` to correctly resolve the path structure (`assets/help/{locale}/{page}.html`).
- The `open()` method relies on `WindowService` to handle the actual window opening logic; if `WindowService` fails, the guide will not appear.
- The `page` signal defaults to a specific URL derived from `FIRST_PAGE` if no argument is provided to `open()`.

## Configuration
No configuration.
