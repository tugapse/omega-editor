# TrackRow (`src/editor/animation/panel/animation-timeline/track-row.ts`)

This file defines the structure and logic for representing individual animation tracks within the timeline panel, determining how properties and entities are labeled.

## Look here to
- How to generate the list of `TrackRow` objects from a `SceneEntity` and its `AnimationTrack`s.
- Determine the display label for an animated property given its component and property name.
- Find the logic for truncating or formatting a `TrackValue` into a short string representation.
- Check if a specific track binding is resolved for a given entity.

## Not here
- The definition or implementation of `AnimationTrack`, `SceneEntity`, `TrackBinding`, or `TrackPlayer` (these are imported from `omega-game-engine`).
- The translation strings used for labels (these are managed by `i18n/i18n.md`).

## How it works
### Generating Track Rows
1. `TrackRows.of` takes a `root` (`SceneEntity`) and an array of `tracks` (`AnimationTrack[]`).
2. It first generates a unique set of "places" by stringifying the `t.path` for every track.
3. It iterates over these unique places. For each place, it filters the input `tracks` to find all tracks matching that place.
4. For each matching track, it creates a `TrackRow` object, determining the `entity` name (using the first track's name if the path is not empty, otherwise using `root.name`), calculating the `label` via `TrackRows.label`, and checking `missing` status using `TrackBinding.resolve`.

### Label Generation
1. `TrackRows.label` checks if the `component` is `TRANSFORM_COMPONENT`. If so, it uses the `PLACE` map to look up a localized label based on the `property`.
2. If not the transform component, it cleans the `property` string (removing `shader.material.`), splits it by '.', and joins the resulting words using `TrackRows.words` to form a readable name.
3. It returns a string combining the component name (without `Behaviour` suffix) and the derived property name, separated by ` › `.

### Value Formatting
1. `TrackRows.text` checks if the `value` is `undefined` (returns '').
2. If the value is an array, it maps each element using the `short` helper and joins them with ', '.
3. If the value is a number, it uses `short` to round it to two decimal places.
4. If the value is a boolean, it returns '✓' or '✕'.
5. Otherwise, it returns the value as a string.

## Changing it
### Changing how entity names are determined in `TrackRows.of`
1. Modify the logic inside `TrackRows.of` where `entity` is assigned: `entity: i ? '' : track.path.length ? track.path.join(' / ') : root.name`.
2. If you change this, ensure that any downstream consumers relying on the entity name being present or empty are updated.

### Customizing property labels for non-Transform components
1. Modify `TrackRows.label` to change how the property name is processed: `const name = property.replace(/^shader\.material\./, '').split('.').map(TrackRows.words).join(' ');`.
2. If you change this, you may need to update `TrackRows.words` if the new naming convention requires different capitalization or spacing logic.

## Contracts & pitfalls
- The `entity` field in `TrackRow` is only populated for the first track encountered for a given "place" (`t.path`). Subsequent tracks sharing the same path will have an empty `entity` string.
- `TrackRows.label` relies on `TRANSFORM_COMPONENT` being the specific string identifier for transform components.
- `TrackRows.text` assumes that if a value is not an array, number, or boolean, it can be safely converted to a string via `String()`.
- The `PLACE` map uses localized strings via `scoped('editor.animation.panel.animation_timeline.track_row')` from `i18n/i18n.ts`, so changes to localization keys will affect the displayed labels.

## Configuration
No configuration.
