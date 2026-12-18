# Prop Creator Utilities (`editor/props/creator/prop-creator.utils.ts`)

This file provides localized text resources specifically for the Prop Creator component and its sub-parts using the scoped translation utility.

## Look here to
- Access the localized strings for the Prop Creator interface.
- Change the translation scope for Prop Creator text.
- Find the translation object used by the Prop Creator.

## Not here
- The definition of the `scoped` function: handled by [i18n/i18n.md](/i18n/i18n.md).
- The structure or logic of the Prop Creator component itself.

## How it works
### Accessing localized strings
1. The `scoped` function from `../../../i18n/i18n` is called with the scope string `'editor.prop_creator'`.
2. This returns the translation object `tr`, which is exported for use elsewhere.

## Changing it
### Changing the Prop Creator translation scope
1. Modify the string passed to `scoped` in `tr = scoped('editor.prop_creator')`.
2. Ensure that the corresponding translation keys are updated in the localization source files referenced by `i18n/i18n.ts`.

## Contracts & pitfalls
- The exported `tr` object relies entirely on the correct setup and scope definition within [i18n/i18n.md](/i18n/i18n.md).
- Any changes to the scope string must be reflected in the backend translation files.

## Configuration
No configuration.
