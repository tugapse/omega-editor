# ThemeSelector (`src/editor/components/theme-selector/theme-selector.ts`)

This component manages the selection and application of visual themes to the document body element using a dropdown interface.

## Look here to
- How to change the list of available themes or their descriptions.
- Where to modify the logic that applies the theme class to the document body.
- How to change the default theme loaded when the application starts.
- Where the theme selection is persisted across sessions.

## Not here
- The definition of the `DropdownItem` structure: see [app/components/dropdown/dropdown.md](/app/components/dropdown/dropdown.md).
- The implementation details of the `IconDropdown` component: see [app/components/icon-dropdown/icon-dropdown.md](/app/components/icon-dropdown/icon-dropdown.md).
- The internationalization service implementation: see [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initialization and Theme Loading
1. The `constructor` runs, injecting the `DOCUMENT` object.
2. `this.items` is populated by mapping the hardcoded `this.data` array into `DropdownItem` objects.
3. `localStorage.getItem('omg_theme')` retrieves a saved theme code, defaulting to an empty string if none is found.
4. `this.selectedItem` is set by finding the matching theme code in `this.items`.
5. `this.setTheme()` is called using the retrieved or default theme code to apply the initial theme class to `document.body`.

### Theme Selection Flow
1. When an item is selected via `onItemSetected($event)`, the component calls `this.setTheme()` using the selected item's value.
2. `this.setTheme(newThemeClass)` directly sets the `className` of `this.document.body` to the provided theme class string.
3. `this.selectedItem` is updated to the selected event object.
4. `localStorage.setItem('omg_theme', ...)` persists the selected theme code to local storage.

## Changing it
### Adding a New Theme Option
1. Add a new object to the `this.data` array, providing a unique `code`, a `title` (using `tr('theme_selector.new_theme')`), and a `descri` (using `tr('theme_selector.new_theme_desc')`).
2. Ensure the new theme code is valid for CSS application.
3. If the theme needs a specific default behavior, update the logic in `constructor` or `setTheme`.

### Changing Theme Persistence Key
1. Modify the string used in `localStorage.getItem` and `localStorage.setItem` within `constructor` and `onItemSetected` respectively.

## Contracts & pitfalls
- The `setTheme` method relies on the theme class string passed to it being a valid CSS class name that the application expects to apply to `document.body`.
- The constructor assumes that `this.items.find(...)` will always find a match for `savedTheme` if `savedTheme` is not empty, due to the non-null assertion (`!`).
- The component relies on the existence of specific keys in the `tr` translation scope (`editor.theme_selector`).

## Configuration
No configuration.
