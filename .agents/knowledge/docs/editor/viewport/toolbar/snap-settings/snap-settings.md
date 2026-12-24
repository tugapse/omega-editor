# SnapSettingsButton (`src/editor/viewport/toolbar/snap-settings/snap-settings.ts`)

This component manages the UI for configuring gizmo snapping limits via a toolbar button and associated settings panel.

## Look here to
- How to change the position calculation for the settings panel when the button is toggled.
- Where to modify the default snap limits (move, rotate, scale) displayed in the settings.
- How to read or write the current snap settings values into the editor state.
- What happens when a user inputs a non-finite value into a snap setting field.

## Not here
- The definition of the `SnapSettings` structure: defined in [editor/viewport/gizmos/drag/gizmo-snap.md](/editor/viewport/gizmos/drag/gizmo-snap.md).
- The core logic for applying settings changes: handled by `EditorSettingsService` ([editor/core/editor.settings.md](/editor/core/editor.settings.md)).
- Internationalization strings: managed via `scoped` from [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Toggling the settings panel
1. The `onToggle` method is called on the button click event.
2. It updates the `open` signal based on the event's `newState`.
3. If `open()` is true, it calculates the panel's `left` and `top` CSS positions based on the button's bounding box and window dimensions, ensuring it stays within view boundaries.

### Setting a snap value
1. The `set` method is called when an input element changes.
2. It checks if the input value is non-empty and a finite number.
3. If valid, it updates the `settings.snap` object using `GizmoSnap.clean` and calls `this.service.apply()` to persist the change.
4. It then resets the input element's value to reflect the newly saved `settings.snap[key]`.

## Changing it
### Adjusting the displayed snap limits
1. Modify the `fields` array initialization in `SnapSettingsButton`.
2. Update the `SNAP_LIMITS` object within [editor/viewport/gizmos/drag/gizmo-snap.md](/editor/viewport/gizmos/drag/gizmo-snap.md) if the default values need changing.

### Changing how settings are persisted
1. Modify the `set` method to change the validation logic (e.g., allow empty strings, change number checking).
2. Ensure that the `EditorSettingsService` ([editor/core/editor.settings.md](/editor/core/editor.settings.md)) handles the new data structure if necessary.

## Contracts & pitfalls
- The component relies on `viewChild` successfully finding the 'button' and 'panel' elements; failure will cause runtime errors.
- The `set` method assumes that `settings.snap` is mutable and that `GizmoSnap.clean` correctly handles the input structure.
- The panel positioning logic (`onToggle`) assumes `window.innerWidth` and `window.innerHeight` are reliable for boundary checks.

## Configuration
No configuration.
