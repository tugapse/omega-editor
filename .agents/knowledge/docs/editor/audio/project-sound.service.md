# ProjectSoundService (`src/editor/audio/project-sound.service.ts`)

This service manages the sound configuration, including volume settings and filter presets, for the currently open project, persisting these settings to the project file.

## Look here to
- How do I update the `maxVoices` setting for the project sound?
- Where is the logic to load sound settings when a new project is opened?
- How can I save a new filter preset to the project's sound configuration?
- What happens if the project sound file cannot be read during initialization?
- How is the `ready` state determined for sound settings operations?

## Not here
- Asset uploading/retrieval logic: Handled by the asset service ([app/api/services/asset.service.md]).
- Determining the currently active project ID: Managed by the editor state service ([editor/core/editor-state.service.md]).
- Displaying user feedback messages: Handled by the toast service ([editor/shell/toast/toastr.service.md]).

## How it works
### Initialization Flow
1. The constructor runs an `effect` that observes `this.state.activeProject()?.id`.
2. Upon detecting a project ID, it calls `this.open(id)` to begin loading the project's sound configuration.

### Opening Project Sound
1. `whenReady()` calls `open(id)` to ensure the sound configuration is loaded.
2. `open(projectId)` checks if the project ID matches and if the service is already ready or reading; if so, it returns the existing loading promise.
3. If new, it sets `this.projectId`, resets `this.ready` to `false`, and calls `this.read(projectId)`.
4. `read(projectId)` sets `this.reading = true` and attempts to list assets for the project.
5. It finds the asset matching `PROJECT_SOUND_PATH` using `GameAssets.path(a)`.
6. If found, it fetches the content using `this.assets.getTextAssetContent` and parses the JSON using `ProjectSoundService.parse`.
7. It updates `this.settings` using `SoundSettingsReader.read(json)` and `this.presets` using `ProjectSoundService.readPresets(json['presets'])`.
8. Finally, it sets `this.ready.set(true)` and sets `this.reading = false`.

### Saving Project Sound
1. `save()` checks if `this.projectId` and `this.ready()` are true.
2. It constructs the JSON object containing current settings and presets.
3. It chains onto `this.saving` to ensure sequential writes.
4. It creates a `File` object using `PROJECT_SOUND_FILE`.
5. It uploads the asset using `this.assets.uploadAsset(projectId, file, PROJECT_SOUND_DIR, 'text')`.
6. Errors are caught, logged, and a toast notification is shown via `this.toast.show`.

## Changing it
### Modifying Sound Settings
1. Call `set(key, value)` on the service instance.
2. Ensure `this.ready()` is true before calling `set`.
3. The service reads the new value using `SoundSettingsReader.read` and updates `this.settings`.
4. The service applies the change immediately to the running game instance via `Sound.setVolume` or `Sound.scene.maxVoices`.
5. Call `save()` to persist the change to the project file.

### Implementing Preset Saving
1. Call `savePreset(name, filters)` on the service instance.
2. Ensure `this.ready()` is true.
3. The service updates `this.presets` using `this.presets.update` to either replace or add the preset.
4. Call `save()` to persist the new preset structure to the project file.

## Contracts & pitfalls
- Operations like `set`, `savePreset`, and `removePreset` will silently fail (return `Promise.resolve()`) if `this.ready()` is false.
- The `save()` method guarantees that multiple calls are executed sequentially via the `this.saving` promise chain.
- The `readPresets` static method strictly filters presets, only accepting those that are arrays and have a string `name`.
- `ProjectSoundService.withoutId` strips `uuid` and `_uuid` from filters before saving, meaning presets are not inherently tied to specific filter instances.

## Configuration
No configuration.
