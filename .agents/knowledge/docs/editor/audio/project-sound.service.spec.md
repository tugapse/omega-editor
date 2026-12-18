# ProjectSoundService Spec (`editor/audio/project-sound.service.spec.ts`)

This file contains unit tests for `ProjectSoundService`, verifying its initialization, saving logic, and handling of asset file operations.

## Look here to
- verify the default values for `ProjectSoundService` when no sound file exists
- test the process of saving volumes and presets to the sound asset
- check how `ProjectSoundService` handles failure when reading the initial sound file
- confirm that saving fails gracefully and notifies the user via `ToastService` when asset upload fails

## Not here
- The actual implementation of `ProjectSoundService` logic: see [editor/audio/project-sound.service.md](/editor/audio/project-sound.service.md).
- The definition of asset listing or content retrieval: see [app/api/services/asset.service.md](/app/api/services/asset.service.md).
- How project state is set: see [editor/core/editor-state.service.md](/editor/core/editor-state.service.md).

## How it works
### Initialization with defaults
1. `make(null)` is called, simulating a project without a sound file.
2. `ProjectSoundService.whenReady()` is awaited.
3. Assertions confirm `ready()` is true and `maxVoices` defaults to 32, while presets are empty.

### Saving and Preset Management
1. `make('{"music":0.4,"presets":[...]}')` is called, simulating a project with an existing sound file.
2. `sound.set('sfx', 5)` updates a volume setting.
3. `sound.savePreset('Muffled', [filter])` is called, which triggers asset upload logic.
4. The resulting saved JSON is inspected to confirm volume and preset count updates.
5. `sound.filtersOf('Muffled')` retrieves the created filters, verifying they are unique instances.
6. `sound.removePreset('Muffled')` is called to verify state rollback.

### Offline/Read Failure Handling
1. `make('{"music":0.4}')` is called, and `api.listAssets` is mocked to throw an error ('offline').
2. `sound.whenReady()` is awaited, and `ready()` is asserted to be false.
3. `sound.save()` is called while offline, and `written` array is checked to ensure no write occurred.
4. `api.listAssets` is mocked to return an empty list, and `sound.whenReady()` is called again, asserting `ready()` becomes true.

### Save Failure Notification
1. `make(null)` is called, and `api.uploadAsset` is mocked to throw an error ('full').
2. `sound.save()` is called, and `ToastService.show` is asserted to have been called.

## Changing it
### Modifying default voice count
1. Locate the `it('a project without the file has the defaults', ...)` test case.
2. Change the expected value in `expect(sound.settings().maxVoices).toBe(32);` to the new default.
3. If the default is set internally in `ProjectSoundService`, modify the source file for `ProjectSoundService` accordingly.

### Changing the asset path for sound files
1. Locate the `make` function's mock setup.
2. Modify the virtual path in `api.listAssets` mock: `virtualPath: 'Build/sound.json'`.
3. Ensure any related logic in `ProjectSoundService` that hardcodes this path is updated.

## Contracts & pitfalls
- The `make` function relies on `AssetService` mocks to simulate file existence and content retrieval; changes to the mock structure will break tests.
- The test assumes that `LowPassFilter` instances created by `sound.savePreset` are unique objects, verified by checking `a.uuid !== b.uuid`.
- The offline saving mechanism relies on `api.listAssets` throwing an error to trigger the `ready()` flag to become false.

## Configuration
No configuration.
