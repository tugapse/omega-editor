# InputNames (`editor/project/input-settings/input-names.ts`)

This file provides static methods to resolve human-readable strings for keyboard keys, mouse buttons, and controller buttons based on input identifiers.

## Look here to
- How do I get the localized string for a specific keyboard key like 'space' or 'enter'?
- What is the correct way to map a numeric mouse button ID to its display name?
- How should I translate a `CanonicalButtonName` from the game engine into a display string?
- Where are the predefined mappings for common keys and arrow directions stored?

## Not here
- The definition of `CanonicalButtonName`: found in `omega-game-engine`.
- The translation function `scoped`: defined in [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Resolving a Keyboard Key Name
1. Input `key` is converted to lowercase.
2. If `key` is empty, it returns the translation for 'key.none'.
3. It checks the `KEYS` map for a direct match. If found, it returns the translated value from `KEYS`.
4. If no direct match, it checks the `ARROWS` map. If found, it returns the arrow symbol.
5. Otherwise, it defaults to capitalizing the first letter of the input string (or using the uppercase version if the string length is 1).

### Resolving a Mouse Button Name
1. The input `button` (a number) is used directly to construct a translation key (`mouse.button_N`).
2. The translation function `tr` is called with this constructed key.

### Resolving a Controller Button Name
1. The input `button` (`CanonicalButtonName`) is transformed by replacing uppercase letters with `_lowercase`.
2. This transformed string is used to construct a translation key (`controller.transformed_name`).
3. The translation function `tr` is called with this constructed key.

## Changing it
### Adding a new keyboard key mapping
1. Update the `KEYS` constant in `editor/project/input-settings/input-names.ts` with the new key and its corresponding translation key.
2. Ensure the necessary translation string exists in the localization files managed by [i18n/i18n.md](/i18n/i18n.md).

### Adding a new controller button type
1. Update the `CanonicalButtonName` enum/type definition in `omega-game-engine`.
2. Update the logic within `InputNames.controllerButton` if the transformation logic needs to change for the new button type.

## Contracts & pitfalls
- The `key` method relies on the `KEYS` and `ARROWS` maps containing all expected common inputs; unknown inputs fall back to basic string capitalization.
- `controllerButton` assumes that the transformation logic (`.replace(/[A-Z]/g, (c) => \`_${c.toLowerCase()}\`)`) correctly maps all `CanonicalButtonName` variants to valid translation keys.
- The `mouseButton` method relies on the existence of translation keys formatted as `mouse.button_N` for the provided numeric button ID.

## Configuration
No configuration.
