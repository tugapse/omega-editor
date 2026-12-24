# Materials Internationalization (`editor/materials/materials.i18n.ts`)

This file exports a localized translation object (`tr`) specifically scoped for material file strings within the editor.

## Look here to
- Access the localized strings for material files in the editor.
- Change the scope or prefix used for material file translations.
- Understand how the translation function `tr` is initialized.

## Not here
- The definition of the translation function itself: handled by the core i18n module ([i18n/i18n.md](/i18n/i18n.md)).
- The actual content of the translations: these are loaded by the i18n system.

## How it works
### Exporting Material Translations
1. The `scoped` function from `../../i18n/i18n` is called with the string 'editor.materials'.
2. The resulting translation object is exported as `tr`.

## Changing it
### Changing the Translation Scope
1. Modify the string passed to `scoped` in `editor/materials/materials.i18n.ts` to change the namespace prefix for material strings.
2. Ensure any consuming code that relies on the 'editor.materials' scope is updated if the prefix changes.

## Contracts & pitfalls
- The exported `tr` object relies entirely on the correct initialization and behavior of the `scoped` function from `../../i18n/i18n`.
- Any change to the scope string must be reflected in all consumers of `tr`.

## Configuration
No configuration.
