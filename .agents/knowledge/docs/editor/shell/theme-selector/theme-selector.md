# ThemeSelector (`editor/shell/theme-selector/theme-selector.ts`)

This component is responsible for managing, displaying, and applying a selected theme class to the document body, persisting the choice in local storage.

## Look here to
- How do I change the list of available themes (e.g., add 'theme-new-style')?
- Where is the logic to load the saved theme from local storage (`omg_theme`)?
- How can I modify the theme application mechanism (e.g., apply to a specific element instead of `document.body`)?
- What is the exact mechanism for applying the theme class using `setTheme`?

## Not here
- The definition of `DropdownItem` structure: see [app/components/dropdown/dropdown.md](/app/components/dropdown/dropdown.md).
- The translation function scoping: see [i18n/i18n.md](/i18n/i18n.md).
- The implementation details of the dropdown UI component: see [app/components/icon-dropdown/icon-dropdown.md](/app/components/icon-dropdown/icon-dropdown.md).

## How it works
### Component Initialization and Theme Loading
1. The `ThemeSelector` constructor runs, injecting the `Document` object.
2. It maps the static `data` array into the `this.items` array, creating `DropdownItem` objects.
3. It attempts to retrieve a saved theme value from `localStorage` using the key `'omg_theme'`, defaulting to an empty string if not found.
4. It finds the corresponding `DropdownItem` in `this.items` based on the saved theme value and sets it as `this.selectedItem`.
5. It calls `this.setTheme()` using the value of `this.selectedItem` to apply the initial theme class to `document.body`.

### Theme Selection and Application
1. When `onItemSetected($event)` is called with a selected `DropdownItem`, it first calls `this.setTheme($event.value.toString())` to update the body class.
2. It updates the internal state by setting `this.selectedItem = $event`.
3. It persists the selection by calling `localStorage.setItem('omg_theme', this.selectedItem.value.toString())`.

## Changing it
### Adding a New Theme
1. Add a new entry object to the `this.data` array, ensuring it contains a unique `code` and corresponding translation keys for `title` and `descri`.
2. Ensure the translation keys are defined in the appropriate language files managed by `scoped('editor.theme_selector')`.
3. If the new theme requires specific CSS, update the styles referenced by `theme-selector.scss`.

### Changing Local Storage Key
1. Modify the string `'omg_theme'` in the `constructor` (for reading) and `onItemSetected` (for writing).
2. Update any related configuration or usage points across the application that rely on this key.

## Contracts & pitfalls
- The `this.data` array must contain unique `code` values, as this is used to match against the saved value from `localStorage`.
- The `constructor` relies on `localStorage.getItem('omg_theme')` returning a value that matches one of the `code` properties in `this.data` to successfully initialize `this.selectedItem`.
- `setTheme` directly manipulates `document.body.className`; any change to this mechanism requires careful consideration of how other parts of the application might rely on the body class structure.
- The `onItemSetected` method assumes that `$event.value` is a string that can be used as a CSS class name.

## Configuration
No configuration.
