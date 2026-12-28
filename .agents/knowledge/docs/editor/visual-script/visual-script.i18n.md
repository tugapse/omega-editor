# Visual Scripting Localization (`editor/visual-script/visual-script.i18n.ts`)

This file exports a localized translation function (`tr`) scoped specifically for visual scripting strings, covering window, variable, node, port, and compiler error texts.

## Look here to
- Access the localized strings for visual scripting UI elements.
- Change the scope or locale used for visual script text translations.
- Find the translation function used throughout the visual scripting editor components.

## Not here
- The definition of the underlying translation mechanism: handled by [i18n/i18n.md](/i18n/i18n.md).
- The specific visual scripting logic or node definitions.

## How it works
### Initializing Translation Scope
1. The `scoped` function from `../../i18n/i18n` is called with the key `'editor.visual_script'`.
2. This returns the constant `tr`, which is the localized translation function for this component.

## Changing it
### Modifying the Translation Scope
1. Change the string passed to `scoped` (e.g., from `'editor.visual_script'` to `'new.script.scope'`).
2. Update all calling sites within the visual scripting module to use the new scope if necessary.

## Contracts & pitfalls
- The `tr` function relies entirely on the implementation provided by `scoped` in [i18n/i18n.md](/i18n/i18n.md) to resolve translations.
- The scope `'editor.visual_script'` must match the keys defined in the underlying translation resource files.

## Configuration
No configuration.
