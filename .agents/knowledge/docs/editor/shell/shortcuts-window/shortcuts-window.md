# ShortcutsWindow (`src/editor/shell/shortcuts-window/shortcuts-window.ts`)

This component defines and holds the static configuration data for various keyboard shortcuts used within the editor shell interface.

## Look here to
- Modify the default list of keyboard shortcuts for the editor.
- Change the grouping or titles of the shortcut categories (e.g., "Selection", "Viewport").
- Update the key combinations associated with a specific action (e.g., changing Ctrl+S to something else).
- Find the source of the default shortcut mappings.

## Not here
- The actual logic that executes a shortcut when pressed is not defined here; this file only holds the definitions.
- Internationalization (i18n) lookups are handled by the scoped function from [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initializing Shortcut Groups
1. The component initializes its `groups` property by defining an array of `ShortcutGroup` objects.
2. Each `ShortcutGroup` is populated with a `title` derived from `tr('title.xxx')`, and an array of `Shortcut` objects.
3. Each `Shortcut` object contains a `label` (derived from `tr('label.xxx')`) and an array of `keys` (representing one or more key combinations).
4. The component uses `ChangeDetectionStrategy.OnPush` to manage rendering based on input changes.

## Changing it
### Adding a new shortcut group
1. Define a new `ShortcutGroup` object within the `protected readonly groups` array.
2. Set the `title` using `tr('title.new_group_name')`.
3. Populate the `shortcuts` array with new `Shortcut` objects, defining their `label` and `keys`.

### Modifying an existing shortcut key binding
1. Locate the relevant `ShortcutGroup` within `protected readonly groups`.
2. Find the target `Shortcut` object.
3. Update the `keys` array for that shortcut to reflect the new key combination.

## Contracts & pitfalls
- The structure of `Shortcut` (`label: string`, `keys: string[][]`) and `ShortcutGroup` (`title: string`, `shortcuts: Shortcut[]`) must be maintained for the template to render correctly.
- All labels and titles rely on the `scoped` function from `i18n/i18n.ts` to resolve localized strings.
- The `keys` array uses string literals for keys (e.g., 'Ctrl', 'F2') or calls to `tr()` for dynamic keys (e.g., `tr('key.space')`).

## Configuration
No configuration.
