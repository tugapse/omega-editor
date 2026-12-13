# Built-in Translations (`src/i18n/built-in.ts`)

This file serves as a static repository of hardcoded, built-in localization strings and a list of supported languages for the application.

## Look here to
- find the list of supported languages (`LANGUAGES`)
- locate default string values for UI elements like "Select an item"
- check error messages for project creation failures (e.g., "Give the project a name.")
- find strings related to project dialogs (e.g., "Delete {name}?")
- retrieve status messages for project operations (e.g., "Deleting…")
- access strings related to the Asset Explorer interface

## Not here
- dynamic translation logic or loading mechanisms (handled by other parts of the application)
- definitions for how specific placeholders like `{m}` or `{h}` are resolved (these are used within the strings)
- the list of all available classes or functions (this file only exports constants)

## How it works
Definitions only: no runtime flow. This file exports two constants: `LANGUAGES`, which is a readonly array of supported language codes, and `BUILT_IN`, which is a record mapping translation keys (strings) to their default English string values.

## Changing it
### Adding a new built-in string
1. Add the new translation key (e.g., `"new.key.here"`) to the `BUILT_IN` record.
2. Provide the desired default English string as the value for that key.

### Adding a new supported language
1. Append the new language code (e.g., `"fr-FR"`) to the `LANGUAGES` array.

## Contracts & pitfalls
- The `BUILT_IN` keys must match the keys expected by the localization system consuming this file.
- The `LANGUAGES` array must contain valid language codes recognized by the application.
- Strings containing placeholders (e.g., "{m} min ago") rely on the consuming code correctly substituting those placeholders.

## Configuration
No configuration.
