# PropertyPicker (`editor/animation/panel/property-picker/property-picker.ts`)

This component manages the UI for selecting an entity and one of its animatable properties to add to an animation clip.

## Look here to
- How to trigger the PropertyPicker panel when clicking an element in the editor.
- Where to find the list of available properties for a selected entity.
- How to programmatically add a selected property to the current animation clip.
- How to handle closing the picker when clicking outside of it.

## Not here
- The definition of `SceneEntity` or `TrackBinding`: these are imported from `omega-game-engine`.
- The logic for generating property labels: this is handled by `TrackRows.label` in `../animation-timeline/track-row`.
- The core animation session state management: this is provided by `AnimationSession` from `../../animation-session.service`.

## How it works
### Opening the Picker
1. A click event triggers `toggle(event)` on the host element.
2. `toggle` calculates the screen position (`this.place.set`) relative to the clicked element.
3. It populates `this.entities` by mapping all entities under the session's root.
4. It sets the `this.entity` to the root if no entity is currently selected.
5. `this.open` is set to true, displaying the picker.

### Selecting and Adding a Property
1. The user selects an entity from the dropdown (via `choose(event)`), updating `this.entity`.
2. The `choices` computed signal filters all animatable fields of the selected entity, excluding those already tracked in the current clip, and filters further based on the current search term.
3. The user selects a property from the generated choices list.
4. `add(choice)` is called, which uses `this.session.addField(entity, choice.field)` to register the property in the session.

## Changing it
### Modifying Entity Discovery
1. Update the logic within `toggle(event)` if the entity hierarchy traversal needs to change.
2. Ensure the `root` provided by `this.session.root()` is correct for the desired scope.

### Changing Property Filtering Logic
1. Modify the `choices` computed signal to alter which properties are considered available.
2. If the filtering logic relies on external state, ensure `this.session.clip()` and `this.search()` are correctly updated before evaluation.

## Contracts & pitfalls
- The component relies on `AnimationSession` providing a valid `root()` and `clip()` when `toggle` is called.
- The `choices` computed signal assumes `TrackRows.label` correctly formats the property label for display.
- The selection mechanism relies on the index of the `HTMLSelectElement` matching the order in `this.entities()`.
- The `onOutside` handler assumes the picker element (`this.element.nativeElement`) is the correct boundary for dismissal.

## Configuration
No configuration.
