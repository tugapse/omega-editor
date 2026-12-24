# ModelClipPicker (`editor/animation/panel/model-clip-picker/model-clip-picker.ts`)

This component provides a UI element allowing a user to select an existing model clip from an animation session and create a mutable copy of it.

## Look here to
- How do I modify the UI when `session.modelClips()` is empty?
- Where is the logic to copy a clip from the session?
- How can I change the visual appearance of the `<select>` element?
- What controls the disabled state of the clip picker?

## Not here
- The definition of `AnimationSession`: See [../../animation-session.service.md](/editor/animation-session.service.md).
- Internationalization strings: Managed by [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Displaying the Clip Picker
1. The component checks `session.modelClips().length`. If true, the `<select>` element is rendered.
2. The `<select>` element is disabled if `session.busy()` returns true.
3. The component iterates over `session.modelClips()` to populate the `<option>` elements, using the clip's name for display.
4. When the user changes the selection, the `copy($event)` method is called.

### Copying a Clip
1. The `copy(event)` method retrieves the selected index from the HTMLSelectElement.
2. It retrieves the corresponding `clip` object from `this.session.modelClips()` using the index, or `undefined` if no value is selected.
3. The selected value in the `<select>` element is reset to `''`.
4. If a `clip` was found, `this.session.create(clip)` is called to create a copy within the session.

## Changing it
### Changing the Copy Action
1. Modify the `copy(event)` method in `ModelClipPicker` to alter how the clip is passed to `session.create()`.
2. If the copy logic needs to be more complex than a direct pass-through, ensure the new logic respects the contract that `session.create()` accepts a clip object.

## Contracts & pitfalls
- The component relies on `session.modelClips()` returning an array of objects that possess a `name` property.
- The component assumes that the index returned by the `<select>` element corresponds correctly to the index in the array returned by `session.modelClips()`.
- The `copy` method explicitly resets `select.value = ''` after a successful copy, which is part of the current flow.

## Configuration
No configuration.
