# ClipList (`src/editor/inspectors/audio-inspector/clip-list/clip-list.ts`)

This component manages the list of audio clips associated with a specific audio emitter, providing methods to add, replace, remove, rename, and play these clips within the editor inspector.

## Look here to
- How do I add a new audio clip choice to an existing emitter's list?
- Where is the logic to change an existing clip's name or URI?
- How can I stop playback if a clip is removed from the emitter?
- What is the mechanism for playing a specific clip using the emitter's filters?
- How is the unique identifier for a clip tracked when playing it?

## Not here
- The definition of `AudioChoice` or `AudioSlot` is in [editor/inspectors/audio-slot/audio-slot.md](/editor/inspectors/audio-slot/audio-slot.md).
- The logic for generating clip names from choices is in [editor/scene/entities/audio-entities.ts](/editor/scene/entities/audio-entities.md).
- The service responsible for asset discovery is in [editor/assets/explorer/assets-explorer.service.md](/editor/assets/explorer/assets-explorer.service.md).

## How it works
### Adding a clip to the emitter
1. The `add` method receives an `AudioChoice`.
2. It constructs a clip object using `AudioEntities.clipName(choice.name)` and `TextureRefs.uri(choice.id)`.
3. This new clip object is pushed onto the `emitter.clips` array.

### Replacing an existing clip
1. The `replace` method takes an existing `AudioClip`, a new `AudioChoice`, and the original name (`before`).
2. It updates `clip.name` if the original name is null or matches the name derived from `before`.
3. It sets `clip.uri` using `TextureRefs.uri(choice.id)`.

### Removing a clip
1. The `remove` method first checks if the clip is currently playing using `isPlaying(clip)`. If true, it calls `this.preview.stop()`.
2. It then filters `this.emitter.clips` to remove the specified clip.

### Playing a clip
1. The `listen` method calls `this.preview.toggle(clip.uri, this.emitter, this.key(clip))` to attempt playback.
2. If `toggle` returns false (playback failed), it calls `this.explorer.notify()` with an error message derived from `tr('error.cannot_play', { name: clip.name })`.

## Changing it
### Modifying clip naming conventions
1. Update the logic within `add` or `replace` if the desired format for `AudioEntities.clipName(choice.name)` needs to change.
2. Ensure `AudioEntities.clipName` in [editor/scene/entities/audio-entities.ts](/editor/scene/entities/audio-entities.md) is updated if the naming logic is centralized there.

### Changing playback failure notification
1. Modify the error message key in `listen` to change the notification text.
2. Update the translation key in [i18n/i18n.ts](/i18n/i18n.md) if the error message string changes.

## Contracts & pitfalls
- The `emitter` input must be provided and must possess a `clips` array property.
- The `key(clip)` method relies on `this.emitter.uuid` and `clip.uri` remaining stable for correct tracking.
- `isPlaying(clip)` relies on `this.preview.playing()` returning a value that matches the output of `this.key(clip)`.
- The `remove` method assumes that if `isPlaying(clip)` is true, calling `this.preview.stop()` is the correct cleanup action.

## Configuration
No configuration.
