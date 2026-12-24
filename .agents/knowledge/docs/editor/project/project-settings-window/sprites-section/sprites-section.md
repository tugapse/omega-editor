# ProjectSpritesSection (`src/editor/project/project-settings-window/sprites-section/sprites-section.ts`)

This component manages the settings related to sprites and sorting layers within a 2D project configuration window.

## Look here to
- How do I change the `pixelsPerUnit` value for the project?
- Where is the logic to add a new sorting layer?
- How can I rename an existing sorting layer?
- What is the default sorting layer name used?
- How is the project's list of `sortingLayers` retrieved?

## Not here
- The definition of `SortingLayers` itself: found in `omega-game-engine`.
- The implementation of `SortingLayerEdits`: found in `../../sorting-layer-edits`.
- The core project settings service logic: found in `../../project-settings.service`.

## How it works
### Initializing the Component
1. The component initializes by injecting `ProjectSettingsService` to access and modify project settings.
2. It sets `defaultLayer` using `SortingLayers.DEFAULT`.

### Setting Pixels Per Unit
1. The `setPixelsPerUnit` method reads the input value from an event target.
2. If the value is greater than 0, it calls `this.project.change({ pixelsPerUnit: value })` to update the project settings.

### Managing Sorting Layers
1. The `layers` method retrieves the current list of sorting layers by calling `this.project.settings().sortingLayers`.
2. `add()` calls `SortingLayerEdits.add` to generate a new layer list, using the translated string for the new layer name, and then updates the project via `this.project.change`.
3. `rename(from, event)` uses `SortingLayerEdits.rename` to generate a new list; if a new list is returned, it updates the project; otherwise, it reverts the input field value.
4. `remove(name)` calls `SortingLayerEdits.remove` to generate a new list and updates the project via `this.project.change`.
5. `move(name, by)` calls `SortingLayerEdits.move` to generate a new list and updates the project via `this.project.change`.

## Changing it
### Modifying Pixels Per Unit Input Handling
1. Update the logic inside `setPixelsPerUnit` to handle non-positive values differently, if necessary.
2. Ensure the `HTMLInputElement` casting is appropriate for the new input type.
3. Verify that `this.project.change` correctly handles the `pixelsPerUnit` update in `ProjectSettingsService`.

### Changing Sorting Layer Manipulation Logic
1. Modify the specific function in `SortingLayerEdits` (e.g., `SortingLayerEdits.add`) that handles the desired change (add, rename, remove, move).
2. Update the calling method (`add`, `rename`, etc.) in this file if the input contract for `SortingLayerEdits` changes.
3. Ensure the translation key `tr('label.new_layer')` is updated if the label text changes.

## Contracts & pitfalls
- The component relies on `ProjectSettingsService` to correctly handle updates to `pixelsPerUnit` and `sortingLayers`.
- The `rename` method has a specific fallback: if `SortingLayerEdits.rename` returns falsy, the input field value is reset to `from`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must be explicitly triggered via `this.project.change` to update the view.

## Configuration
No configuration.
