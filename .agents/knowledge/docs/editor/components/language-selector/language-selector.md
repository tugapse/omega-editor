# LanguageSelector (`editor/components/language-selector/language-selector.ts`)

This component renders a dropdown selector allowing users to change the active language for the editor interface.

## Look here to
- change the list of available languages displayed in the selector
- modify how selecting a new language triggers a page reload
- adjust the component's rendering strategy or styling
- change the logic for determining the currently selected language

## Not here
- The definition of available locales: found in [i18n/i18n.md].
- The implementation details of the dropdown UI: found in [app/components/icon-dropdown/icon-dropdown.md].
- The specific mechanism for locale switching and page reloading: found in [i18n/i18n.md].

## How it works
### Initializing the Selector
1. The component initializes `items` by calling `availableLocales()` and mapping the results to `DropdownItem` objects.
2. It determines `selectedItem` by finding the item whose `value` matches the result of `currentLocale()`, falling back to the first item if no match is found.

### Handling Item Selection
1. When `onItemSelected(item)` is called, it checks if the `item.value` differs from the current locale returned by `currentLocale()`.
2. If the values differ, `chooseLocale(item.value.toString())` is executed, which triggers the language change and page reload.

## Changing it
### Changing the available locales
1. Modify the logic within `availableLocales()` in [i18n/i18n.md] to return the desired set of locales.
2. If the structure of locale objects changes, update the mapping logic in `LanguageSelector`'s `protected readonly items` initialization.

### Changing the language change behavior
1. Modify the conditional check in `onItemSelected` to alter when `chooseLocale()` is called.
2. If the side effect of `chooseLocale()` needs to change (e.g., not reloading the page), modify the implementation in [i18n/i18n.md].

## Contracts & pitfalls
- The component relies on `availableLocales()` returning an array of objects containing `label` (string) and `key` (string).
- The component assumes `currentLocale()` returns a value that can be compared against the `value` property of `DropdownItem`.
- Changing the structure of `DropdownItem` requires updating the mapping logic in `protected readonly items`.

## Configuration
No configuration.
