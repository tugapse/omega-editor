# Dock Zone Labels (`editor/shell/docking/dock-zone-labels.ts`)

This file defines the visual icons and localized labels for the different docking zones available in the editor shell.

## Look here to
- How to retrieve the SVG path for a specific `DockZone` icon.
- Where to find the function that generates the menu structure for docking zones.
- How to change the localization key used for a specific dock zone label.

## Not here
- The definition of `DockZone` or `DOCK_ZONES`: found in [editor/shell/docking/dock-zones.md](/editor/shell/docking/dock-zones.md).
- The structure of the resulting menu node: defined by `MenuNode` in [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).
- The translation function implementation: located in [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Generating Dock Menu
1. `dockMenu` is called with a `dock` callback function.
2. It iterates over every `zone` in `DOCK_ZONES`.
3. For each `zone`, it constructs a `MenuNode` object.
4. The `id` is set to `dock-${zone}`.
5. The `label` is determined by calling the localized function from `LABELS[zone]()`.
6. The `run` action is set to a function that executes the provided `dock(zone)` callback.

## Changing it
### Changing a Dock Zone Icon
1. Modify the `DOCK_ZONE_ICONS` record in `dock-zone-labels.ts`.
2. Replace the existing SVG path string for the target `DockZone`.

### Changing a Dock Zone Label
1. Modify the `LABELS` record in `dock-zone-labels.ts`.
2. Update the function associated with the target `DockZone` to call a different translation key via `tr()`.

## Contracts & pitfalls
- The `dock` function passed to `dockMenu` must accept a `DockZone` argument.
- The return value of `LABELS[zone]()` must resolve to a string that the context menu system can display.
- The `DOCK_ZONES` array must contain all zones for which an entry exists in `LABELS` to prevent runtime errors in `dockMenu`.

## Configuration
No configuration.
