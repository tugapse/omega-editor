# Cubemap Internationalization (`src/editor/cubemap/cubemap.i18n.ts`)

This file exports a translation scope object (`tr`) specifically for strings related to the cubemap editor interface.

## Look here to
- Access the localized strings for the cubemap editor UI.
- Change the scope or prefix used for cubemap translations.
- Find the mechanism used to retrieve localized text within the cubemap component.

## Not here
- The definition of the translation function itself: handled by [i18n/i18n.md](/i18n/i18n.md).
- The specific UI components that consume these translations.

## How it works
1. The `tr` object is created by calling `scoped('editor.cubemap')` from the `../../i18n/i18n` module. This scopes the translation lookup to the 'editor.cubemap' namespace.

### Accessing Cubemap Translations
The exported `tr` constant provides the interface for accessing localized strings under the 'editor.cubemap' scope.

## Changing it
### Changing the Translation Scope
1. Modify the string passed to `scoped()` in `src/editor/cubemap/cubemap.i18n.ts` to change the namespace prefix for cubemap strings.
2. Update any consuming components to reflect the new expected translation key structure.

## Contracts & pitfalls
- The exported `tr` object relies entirely on the implementation of `scoped` found in [i18n/i18n.md](/i18n/i18n.md) to function correctly.
- Changes to the 'editor.cubemap' namespace string must be mirrored across all consuming components.

## Configuration
No configuration.
