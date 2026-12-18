# SnapSettingsButton (`src/editor/viewport/toolbar/snap-settings/snap-settings.ts`)

This component manages the UI for configuring gizmo snapping limits (move, rotate, scale) via a toolbar button and associated popover panel.

## Look here to
- How to change the default snap limits for move, rotate, or scale.
- Where to modify the labels or units displayed for snap settings fields.
- How to programmatically update the snap settings from another part of the application.
- What happens when the popover panel is positioned relative to the button.

## Not here
- The definition or logic of the snap limits themselves: see [editor/viewport/gizmos/drag/gizmo-snap.md](/editor/viewport/gizmos/drag/gizmo-snap.md).
- The core mechanism for applying settings globally: see [editor/core/editor.settings.md](/editor/core/editor.settings.md).
- The logic for positioning popovers: see [editor/shared/color-popover/popover-position.md](/editor/shared/color-popover/popover-position.md).

## How it works
### Initializing Snap Settings UI
1. The component initializes its fields array using hardcoded mappings derived from `SNAP_LIMITS` and localized strings from `tr`.
2. It subscribes to `EditorSettingsService.onSettingsChanged` via `toSignal` to derive the current snap settings (`this.steps`).
3. The `SnapSettingsButton` component renders, using `viewChild` to acquire references to the button and panel elements.

### Toggling the Popover Panel
1. `onToggle` is called when the button is clicked, setting the `open` signal state.
2. If the panel opens, `PopoverPosition.beside` is called using the button's bounding rectangle to calculate the panel's `left` and `top` CSS styles.

### Setting a Snap Value
1. `set` is called when an input field changes.
2. It checks if the input value is non-empty and a finite number.
3. If valid, it calls `GizmoSnap.clean` to update the snap settings within the service's state, then calls `this.service.apply()` to persist the change.
4. Finally, it updates the input element's value to reflect the current state from `settings.snap[key]`.

## Changing it
### Modifying Snap Limit Defaults
1. Update the `SNAP_LIMITS` object in [editor/viewport/gizmos/drag/gizmo-snap.ts](/editor/viewport/gizmos/drag/gizmo-snap.md) to change the default values.
2. If the labels or units need changing, update the `fields` array definition in this component, referencing new keys in `tr`.

### Changing the Settings Persistence Flow
1. Modify the logic within `set` to change how settings are applied (e.g., calling a different service method instead of `this.service.apply()`).
2. Ensure the input value synchronization (`input.value = String(settings.snap[key])`) remains correct for UI consistency.

## Contracts & pitfalls
- The component relies on `EditorSettingsService` to provide a reactive stream (`onSettingsChanged`) that correctly emits the `snap` portion of the settings.
- The `set` method assumes that `GizmoSnap.clean` correctly handles merging and validation when updating the snap limits.
- The popover positioning relies on `window.innerWidth` and `window.innerHeight` being available and accurate at the time of `onToggle`.
- The component requires the template to correctly define elements with the selectors 'button' and 'panel'.

## Configuration
No configuration.
