# ProjectSoundService (`src/editor/audio/project-sound.service.ts`)

This service manages the sound configuration for an open project, including global volume settings and custom filter presets, persisting this data to a project asset file.

## Look here to
- How to change the default sound settings when a project is first opened?
- Where is the logic to update the `maxVoices` setting in the running game instance?
- How do I save a new filter preset into the project's sound configuration?
- What triggers the loading of the sound settings when the project ID changes?
- How is the sound configuration file path determined for saving/loading?

## Not here
- The mechanism for uploading assets to the backend: handled by [app/api/services/asset.service.ts](/app/api/services/asset.service.md).
- The structure of the sound settings itself: defined in [src/runtime/sound-settings-reader.ts](/runtime/sound-settings-reader.ts).
- The definition of the sound engine objects like `AudioFilter` or `Sound`: defined in `omega-game-engine`.
- The project ID retrieval: handled by [editor/project/settings-project.service.ts](/editor/project/settings-project.service.md).

## How it works
### Initialization Flow
1. The `constructor` runs, setting up an `effect` that observes `this.project.id()`.
2. When the project ID changes, the effect calls `this.open(id)` to load or prepare the sound settings.

### Loading Project Sound
1. `open(projectId)` checks if the project ID matches and if loading is already in progress (`this.reading` or `this.ready()`). If so, it returns the existing promise (`this.loading`).
2. If a new load is required, `this.projectId` is set, `this.ready` is set to `false`, and `this.read(projectId)` is called.
3. `read(projectId)` sets `this.reading = true`.
4. It calls `this.assets.listAssets(projectId)` to find all assets for the project.
5. It searches for the asset matching `PROJECT_SOUND_PATH` using `GameAssets.path(a)`.
6. If found, it fetches the content using `this.assets.getTextAssetContent(...)`.
7. `ProjectSoundService.parse(text)` converts the JSON string to a record.
8. `SoundSettingsReader.read(json)` parses settings, and `ProjectSoundService.readPresets(json['presets'])` parses presets.
9. `this.settings` and `this.presets` signals are updated, and `this.ready` is set to `true`.
10. `finally` block sets `this.reading = false`.

### Saving Project Sound
1. `save()` checks if `this.projectId` and `this.ready()` are true.
2. It constructs a JSON object containing current settings and presets.
3. It creates a `File` object using `PROJECT_SOUND_FILE`.
4. It queues the save operation onto `this.saving` to ensure sequential writes.
5. It calls `this.assets.uploadAsset(projectId, file, PROJECT_SOUND_DIR, 'text')`.
6. Errors during upload trigger logging and display a toast via `this.toast.error(tr('error.not_saved'))`.

## Changing it
### Modifying a specific volume setting
1. Call `set(key, value)` on the service instance.
2. Ensure the project is ready by checking `this.ready()`.
3. The service reads the current settings, applies the change, and updates `this.settings`.
4. It then directly modifies the running sound scene: if `key === 'maxVoices'`, it sets `Sound.scene.maxVoices`; otherwise, it calls `Sound.setVolume(key, settings[key])`.

### Implementing a custom save sequence
1. Modify the logic within `save()` to include additional data serialization before creating the `File` object.
2. Ensure any new data structure is compatible with `ProjectSoundService.parse` or handle parsing errors gracefully.
3. If the new data requires a different file type, update the MIME type passed to `new File()`.

## Contracts & pitfalls
- The service relies on `this.ready()` being true before any modification (`set`, `savePreset`, `removePreset`) takes effect; otherwise, the operation returns immediately.
- The `save()` operation is serialized via `this.saving` to prevent concurrent file write conflicts.
- `set()` modifies the live `Sound.scene` immediately if the project is ready, meaning changes are reflected in the game during editing, not just upon saving.
- `readPresets` strictly filters presets, only accepting those that have a string `name` and an array of `filters`.
- The `withoutId` static method is crucial for serialization, as it explicitly removes `uuid` and `_uuid` from `AudioFilter` objects before saving.

## Configuration
No configuration.
