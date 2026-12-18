# LanguageSelector (`editor/shell/language-selector/language-selector.ts`)

This component renders the editor's language selector, allowing users to change the interface language, which results in a page reload using the chosen locale.

## Look here to
- How do I change the list of available languages displayed in the selector?
- Where is the logic to trigger a locale change upon user selection?
- How is the initial selected language determined if no locale is currently set?
- How can I modify the component's change detection strategy?

## Not here
- The definition of available locales: provided by `availableLocales()` in ([i18n/i18n.md](/i18n/i18n.md)).
- The mechanism for setting the locale: handled by `chooseLocale()` in ([i18n/i18n.md](/i18n/i18n.md)).
- The structure of the dropdown items: defined by `DropdownItem` in ([app/components/dropdown/dropdown.md](/app/components/dropdown/dropdown.md)).

## How it works
### Initialization and Rendering
1. The component initializes `items` by mapping the output of `availableLocales()` to `DropdownItem` objects.
2. The component determines `selectedItem` by checking if any item's value matches `currentLocale()`; if not found, it defaults to the first item in `items`.
3. The component renders using its template, utilizing `IconDropdown` for the UI.

### Handling Language Selection
1. When `onItemSelected(item)` is called, the component checks if `item.value` is different from the current locale returned by `currentLocale()`.
2. If the values differ, `chooseLocale(item.value.toString())` is called, which triggers the locale change and subsequent page reload.

## Changing it
### Modifying the default selected locale
1. Locate the `selectedItem` property in `LanguageSelector`.
2. Change the fallback logic from `this.items[0]` to a different default item or logic if the current locale is not found.

### Changing the language change trigger
1. Modify the `onItemSelected(item)` method.
2. Adjust the condition `item.value !== currentLocale()` to implement a different trigger logic before calling `chooseLocale()`.
3. Ensure that `chooseLocale()` is called with the correct string representation of the new locale value.

## Contracts & pitfalls
- The component relies on `availableLocales()` returning a consistent set of locales that match the keys used by `currentLocale()` and `chooseLocale()`.
- The `onItemSelected` method assumes that `item.value` can be safely converted to a string via `.toString()` before being passed to `chooseLocale()`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must be managed explicitly or via observable subscriptions to trigger UI updates.

## Configuration
No configuration.
