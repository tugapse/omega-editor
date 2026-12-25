# ShortcutsWindow (`src/editor/shell/shortcuts-window/shortcuts-window.ts`)

This component defines and holds the static structure of keyboard shortcuts, categorized into different functional groups for display in the shortcuts window.

## Look here to
- modify the list of available keyboard shortcuts for the editor
- change the title or grouping of shortcut categories (e.g., "selection", "viewport")
- update the key combinations associated with a specific action (e.g., changing 'Ctrl+S' to save)
- find the source of the localized shortcut labels (e.g., `tr('label.save')`)

## Not here
- The actual logic that executes a shortcut when pressed (this component only defines them).
- The mechanism for internationalization lookup (handled by the scoped function from [i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Component Initialization
1. The `ShortcutsWindow` class initializes its `groups` property, which is an array of `ShortcutGroup` objects.
2. Each `ShortcutGroup` is populated with a `title` (retrieved via `tr()`) and an array of `Shortcut` objects.
3. Each `Shortcut` object contains a `label` (retrieved via `tr()`) and an array of `keys` (representing the key combinations).

## Changing it
### Adding a new shortcut group
1. Define a new `ShortcutGroup` object, providing a `title` using `tr('title.new_group')`.
2. Populate the `shortcuts` array within this new group with `Shortcut` objects, defining their `label` and `keys`.
3. Insert the new group into the `protected readonly groups` array in `ShortcutsWindow`.

### Modifying an existing shortcut key combination
1. Locate the target `Shortcut` within the `groups` array.
2. Change the value in the `keys` array for the desired shortcut.
3. If the key combination relies on a localized string, update the corresponding call to `tr('key.xyz')`.

## Contracts & pitfalls
- The `groups` array is `protected readonly`, meaning its structure must be initialized entirely within the class definition; runtime modification is not supported by the current structure.
- Shortcut labels and titles rely entirely on the `scoped` function from `i18n/i18n.ts` to resolve strings; changes to localization keys will break the displayed text.
- The `keys` array structure expects `string[][]`, where each inner array represents one valid sequence of keys for that shortcut.

## Configuration
No configuration.
